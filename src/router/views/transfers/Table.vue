<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-header>
        <b-row class="align-items-center">
          <b-col md="12">
            <b-row class="align-items-center">
              <b-col md="4" class="text-right">
                <b-form-input v-model="searchQuery" placeholder="Search Transfer..." type="text"
                  class="no-border-radius" @input="onSearchInput" />
              </b-col>
              <b-col md="8" class="d-flex align-items-center justify-content-end">
                <b-row>
                  <b-col md="8" class="p-1">
                    <custom-date-range
                      @set-date="setDate"
                    ></custom-date-range>
                  </b-col>
                  <b-col md="4" class="align-end-flex p-1">
                    <b-button class="rounded-0  me-1" @click="addTransfer" variant="primary" v-if="$hasPermission(['transfers-all', 'transfers-create'])">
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
        <b-table :items="filteredTransfers" :fields="visibleColumns" :current-page="currentPage"
          :total-rows="totalTransfers" :responsive="true">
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
          <template #head(pending_amount)>
            <span @click="onSortChange('pending_amount')" class="click-btn">
              Pending Amount
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="pending_amount"
              ></SortingColumn>
            </span>
          </template>
          <template #head(paid_amount)>
            <span @click="onSortChange('paid_amount')" class="click-btn">
              Paid Amount
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="paid_amount"
              ></SortingColumn>
            </span>
          </template>
          <template #cell(paid_amount)="row">
            {{ $helpers.formatCurrency(row.item.paid_amount) }}
          </template>
          <template #cell(pending_amount)="row">
            {{ $helpers.formatCurrency(row.item.pending_amount) }}
          </template>
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button @click="viewTransfer(row.item.id)" v-if="$hasPermission(['transfers-all', 'transfers-view'])"
                class="transparent-button border-0 bg-transparent">
                <i class="fas fa-eye icon-view"></i>
              </b-button>
              <b-button v-if="!row.item.bill_id && $hasPermission(['transfers-all', 'transfers-delete'])"
                @click="deleteTransfer(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <div v-if="!filteredTransfers.length && searchQuery" class="text-center">
          <p>No transfers found for "{{ searchQuery }}".</p>
        </div>

        <b-pagination v-model="currentPage" :total-rows="totalTransfers" :per-page="perPage"
          class="mt-2 justify-content-end" size="sm" />
      </b-card-body>
    </b-card>

    <b-modal v-model="showDeleteModal" title="Confirm Delete" ok-title="Delete" @ok="confirmDelete">
      <p>Are you sure you want to delete this transfer?</p>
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
    title: "Transfers",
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
      title: "Transfers",
      sortStates: {},
      transfers: [],
      totalTransfers: 0,
      currentPage: 1,
      searchQuery: '',
      showDeleteModal: false,
      transferToDelete: null,
      dateRange: [],
      dropdownVisible: false,
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        {id:1, value: 'id', text: '#' },
        {id:2, value: 'date', text: 'Date' },
        {id:3, value: 'paid_amount', text: 'Paid Amount' },
        {id:4, value: 'pending_amount', text: 'Pending Amount' },
      ],
      meta: null
    };
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchTransfers(this.searchQuery);
      }
    }
  },
  created() {
    this.dateRange = this.$helpers.setDateRangeFromURL();
    if (this.dateRange.length == 0) {
      this.fetchTransfers();
    }
  },
  computed: {
    perPage() {
      return this.meta ? this.meta.per_page : 10;
    },
    visibleColumns() {
      const columns = this.selectedColumns
        .map(column => this.tableFields.find(field => field.key === column))
        .filter(Boolean);

      const actionsColumn = this.tableFields.find(field => field.key === 'actions');
      if (actionsColumn && !this.selectedColumns.includes('actions')) {
        columns.push(actionsColumn);
      }

      return columns;
    },
    filteredTransfers() {
      let filtered = [...this.transfers] ?? [];
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(transfer =>
          Object.keys(transfer).some(key =>
            String(transfer[key]).toLowerCase().includes(query)
          )
        );
      }

      return filtered;
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'date', label: 'Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'paid_amount', label: 'Paid Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'pending_amount', label: 'Pending Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'actions', label: 'Actions', sortable: false, tdClass: 'text-center', thClass: 'text-end' },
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
        this.fetchTransfers();
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedColumns-transfers');
      return savedColumns ? JSON.parse(savedColumns) : [
        'date', 'paid_amount', 'pending_amount'
      ];
    },

    // Save selected columns to localStorage
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedColumns-transfers', JSON.stringify(this.selectedColumns));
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
        this.fetchTransfers(this.searchQuery);
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchTransfers();
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
    },
    fetchTransfers(search = '') {
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('search', search);
      params.append('sort_by', this.sortStates.sortBy || 'created_at');
      params.append('sort_direction', this.sortStates.sortDirection || 'desc');

      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        params.append('start_date', this.dateRange.start_date);
        params.append('end_date', this.dateRange.end_date);
      } else {
        params.delete('start_date');
        params.delete('end_date');
      }

      this.$http.get(`/transfers?${params.toString()}`).then(response => {
        this.transfers = response.data.data;
        this.totalTransfers = response.data.meta.total;
        this.meta = response.data.meta;
      });
    },
    deleteTransfer(transferId) {
      this.transferToDelete = transferId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/transfers/${this.transferToDelete}`).then(() => {
        this.fetchTransfers(this.searchQuery);
        this.showDeleteModal = false;
        this.transferToDelete = null;
      });
    },
    viewTransfer(transferId) {
      this.$router.push({ name: 'ViewTransfer', params: { id: transferId } });
    },
    editTransfer(transferId) {
      this.$router.push({ name: 'EditTransfer', params: { id: transferId } });
    },
    addTransfer() {
      this.$router.push({ name: 'AddTransfer' });
    },
    onSearchInput: debounce(function () {
      this.fetchTransfers(this.searchQuery);
    }, 300),
  },
};
</script>