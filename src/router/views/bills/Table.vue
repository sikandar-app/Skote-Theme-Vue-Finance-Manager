<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-header>
        <b-row class="align-items-center">
          <b-col md="12">
            <b-row class="align-items-center">
              <b-col md="4" class="text-right">
                <b-form-input v-model="searchQuery" placeholder="Search Bill..." type="text" class="no-border-radius"
                  @input="onSearchInput" />
              </b-col>
              <b-col md="8" class="d-flex align-items-center justify-content-end">
                <b-row>
                  <b-col md="9" class="p-3">
                    <custom-date-range
                      @set-date="setDate"
                    ></custom-date-range>
                  </b-col>
                  <b-col md="3" class="align-end-flex p-1">
                    <b-button class="rounded-0 me-1" @click="addBill" variant="primary" v-if="$hasPermission(['bills-all', 'bills-create'])">
                      <i class="fa fa-plus"></i>
                    </b-button>
                    <b-dropdown id="dropdown-columns" text=" " variant="primary" class="filter-dropdown filterbtn"
                      :visible="dropdownVisible" right>
                      <template #button-content>
                        <i class="fas fa-filter" @click="toggleDropdown"></i>
                      </template>
                      <b-dropdown-item-button v-for="(column, index) in columnOptions" :key="index"
                        @click="toggleColumnSelection(column.value, column.id)">
                        <b-form-checkbox v-model="selectedColumns" :value="column.value">{{ column.text
                          }}</b-form-checkbox>
                      </b-dropdown-item-button>
                    </b-dropdown>
                  </b-col>
                </b-row>
              </b-col>
            </b-row>
          </b-col>
        </b-row>
      </b-card-header>
      <b-card-body>
        <b-table 
          :items="filteredBills" 
          :fields="visibleColumns" 
          :current-page="currentPage" 
          :total-rows="totalBills"
          :responsive="true"
        >
          <template #head(id)>
            <span @click="onSortChange('id')" class="click-btn">
              # 
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="id"
              ></SortingColumn>
            </span>
          </template>
          <template #head(date)>
            <span @click="onSortChange('date')" class="click-btn">
              Date
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="date"
              ></SortingColumn>
            </span>
          </template>
          <template #head(total_amount)>
            <span @click="onSortChange('total_amount')" class="click-btn">
              Total Amount
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="total_amount"
              ></SortingColumn>
            </span>
          </template>
          <template #cell(total_amount)="row">
            {{ $helpers.formatCurrency(row.item.total_amount) }}
          </template>
          <template #cell(status)="row">
            <b-badge :variant="$helpers.getStatusVariant(row.item.status)" class="text-capitalize custom-badge">
              {{ row.item.status }}
            </b-badge>
          </template>
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button @click="viewBill(row.item.id)" v-if="$hasPermission(['bills-all', 'bills-view'])"
                class="transparent-button border-0 bg-transparent">
                <i class="fas fa-eye icon-view"></i>
              </b-button>
              <!-- <b-button @click="editBill(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button> -->
              <b-button v-if="!row.item.transfer_id && $hasPermission(['bills-all', 'bills-delete'])"
                @click="deleteBill(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <div v-if="!filteredBills.length && searchQuery" class="text-center">
          <p>No bills found for "{{ searchQuery }}".</p>
        </div>
        <b-row>
          <b-col cols="12" md="6">
            <EntriesPerPage :total="totalBills" :component-name="'bills'" @update-per-page-bills="onPerPageUpdate"></EntriesPerPage>
          </b-col>
          <b-col cols="12" md="6">
            <div class="dataTables_paginate paging_simple_numbers float-end">
              <ul class="pagination  mb-0">
                <b-pagination
                  v-model="currentPage"
                  :total-rows="totalBills"
                  :per-page="perPage"
                  class="mt-2 justify-content-end"
                  size="sm"
                />
              </ul>
            </div>
          </b-col>
        </b-row>
      </b-card-body>
    </b-card>

    <b-modal v-model="showDeleteModal" title="Confirm Delete" ok-title="Delete" @ok="confirmDelete">
      <p>Are you sure you want to delete this bill?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import { debounce } from 'lodash';
import { BTable, BButton, BModal, BCard, BCardHeader, BCardBody, BFormInput, BPagination, BRow, BCol } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Bills",
    meta: [
      {
        name: "description",
        content: appConfig.description,
      },
    ],
  },
  components: {
    Layout,
    PageHeader,
    BTable,
    BButton,
    BModal,
    BCard,
    BCardHeader,
    BCardBody,
    BFormInput,
    BPagination,
    BRow,
    BCol,
  },
  data() {
    return {
      title: "Bills",
      sortStates: {},
      bills: [],
      totalBills: 0,
      currentPage: 1,
      perPage: 10,
      meta: null,
      searchQuery: '',
      showDeleteModal: false,
      billToDelete: null,
      dateRange: [],
      dropdownVisible: false,
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        {id: 1, value: 'id', text: '#' },
        {id: 2, value: 'date', text: 'Date' },
        {id: 3, value: 'name', text: 'Name' },
        {id: 4, value: 'status', text: 'Status' },
        {id: 5, value: 'total_amount', text: 'Total Amount' },
      ],
    };
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchBills(this.searchQuery);
      }
    }
  },
  created() {
    this.dateRange = this.$helpers.setDateRangeFromURL();
    if (this.dateRange.length == 0) {
      this.fetchBills();
    }
  },
  computed: {
    visibleColumns() {
      // Filter out the 'actions' column if it's not selected
      const columns = this.selectedColumns
        .map(column => this.tableFields.find(field => field.key === column))
        .filter(Boolean);

      // Always include the 'actions' column at the end
      const actionsColumn = this.tableFields.find(field => field.key === 'actions');
      if (actionsColumn && !this.selectedColumns.includes('actions')) {
        columns.push(actionsColumn);
      }

      return columns;
    },
    filteredBills() {
      let filtered = this.bills;

      // Apply search query filter
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(bill =>
          Object.keys(bill).some(key =>
            String(bill[key]).toLowerCase().includes(query)
          )
        );
      }

      return filtered;
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'date', label: 'Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'name', label: 'Name', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'total_amount', label: 'Total Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'status', label: 'Status', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' },
      ];
    },
  },
  methods: {
    onSortChange(sortBy) {
        // Initialize the sorting state for the table if it doesn't exist
        if (!this.sortStates) {
            this.sortStates.push({
                sortBy: '',
                sortDirection: '',
            });
        }

        // Toggle sorting direction if the same column is clicked
        if (this.sortStates.sortBy === sortBy) {
            this.sortStates.sortDirection =
            this.sortStates.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            // Set new sorting column and default direction
            this.sortStates.sortBy = sortBy;
            this.sortStates.sortDirection = 'asc';
        }
        this.fetchBills();
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchBills();
    },
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchBills(this.searchQuery);
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedColumns-bills');
      return savedColumns ? JSON.parse(savedColumns) : [
        'date', 'name', 'total_amount', 'status'
      ];
    },

    // Save selected columns to localStorage
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedColumns-bills', JSON.stringify(this.selectedColumns));
    },
    toggleColumnSelection(columnValue, id) { 
        // Find the index based on the column ID
        const index = this.selectedColumns.findIndex((col, idx) => idx === id - 1);

        if (this.selectedColumns.includes(columnValue)) {
            // Remove the columnValue from the array
            this.selectedColumns = this.selectedColumns.filter(col => col !== columnValue);
        } else {
            // Add columnValue at the correct index
            if (index === -1) {
                this.selectedColumns[id - 1] = columnValue;
            } else {
                this.selectedColumns.splice(id - 1, 0, columnValue);
            }
        }

      this.saveSelectedColumnsToLocalStorage(); // Save to localStorage whenever selection changes
      this.fetchBills(this.searchQuery);
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
    },
    fetchBills(search = '') {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('search', search);
      params.append('per_page', this.perPage);
      params.append('sort_by', this.sortStates.sortBy || 'created_at');
      params.append('sort_direction', this.sortStates.sortDirection || 'desc');

      // Date range params
      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        params.append('start_date', this.dateRange.start_date);
        params.append('end_date', this.dateRange.end_date);
      } else {
        params.delete('start_date');
        params.delete('end_date');
      }

      // Call API with filtering parameters
      this.$http.get(`/bills?${params.toString()}`)
        .then(response => {
          this.bills = response.data.data; // Update with bills
          this.totalBills = response.data.meta.total;
          this.perPage = response.data.meta.per_page;
        });
    },
    deleteBill(billId) {
      this.billToDelete = billId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/bills/${this.billToDelete}`).then(() => {
        this.fetchBills(this.searchQuery);
        this.showDeleteModal = false;
        this.billToDelete = null;
      });
    },
    viewBill(billId) {
      this.$router.push({ name: 'ViewBill', params: { id: billId } });
    },
    // editBill(billId) {
    //   this.$router.push({ name: 'EditBill', params: { id: billId } });
    // },
    addBill() {
      this.$router.push({ name: 'GenerateBill' });
    },
    onSearchInput: debounce(function () {
      this.fetchBills(this.searchQuery);
    }, 500),
  },
};
</script>
