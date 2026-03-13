<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-header>
        <!-- Filters Row -->
        <b-row class="align-items-center">
          <b-col md="12">
            <b-row class="align-items-center">
              <b-col md="4" class="text-right">
                <b-form-input v-model="searchQuery" placeholder="Search customers..." type="text" class="no-border-radius"
                  @input="onSearchInput" />
              </b-col>
              <b-col md="8" class="d-flex align-items-center justify-content-end">
                <b-row>
                  <!-- <b-col md="10" class="p-1">
                    <custom-date-range
                      @set-date="setDate"
                    ></custom-date-range>
                  </b-col> -->
                  <b-col md="12" class="align-end-flex p-1">
                    <b-dropdown id="dropdown-columns" text="" variant="primary" class="filter-dropdown filterbtn me-1"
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
                    <!-- <b-button class="rounded-0 me-1" variant="primary">
                      <i v-if="loading" class="bx bx-hourglass bx-spin"></i>
                      <i class="bx bx-sync" v-else></i>
                    </b-button> -->
                  </b-col>
                </b-row>
              </b-col>
            </b-row>
          </b-col>
        </b-row>
      </b-card-header>
      <b-card-body>
        <div class="table-responsive table-hover mb-0">
          <b-table :items="filteredCustomers" :fields="visibleColumns" :current-page="currentPage"
            :total-rows="totalCustomers" :responsive="true">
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
            <template #head(is_valid_phone_number)>
              <span @click="onSortChange('is_valid_phone_number')" class="click-btn">
                Is Phone Valid?
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="is_valid_phone_number"
                ></SortingColumn>
              </span>
            </template>
            <template #cell(is_valid_phone_number)="row">
              <b-badge :variant="$helpers.getStatusVariant(row.item.is_valid_phone_number)">
                {{ row.item.is_valid_phone_number == 1 ? 'Valid' : 'Invalid' }}
              </b-badge>
            </template>
            <!-- <template #cell(actions)="row">
              <div class="text-end">
                <b-button @click="viewCustomer(row.item.id)" class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-eye icon-view"></i>
                </b-button>
                <b-button @click="editCustomer(row.item.id)" class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-edit icon-edit"></i>
                </b-button>
                <b-button @click="deleteCustomer(row.item.id)" class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-trash icon-delete"></i>
                </b-button>
              </div>
            </template> -->
          </b-table>
        </div>
        <b-row>
          <b-col cols="12" md="6">
            <EntriesPerPage :total="totalCustomers" :component-name="'customers'" @update-per-page-customers="onPerPageUpdate" />
          </b-col>
          <b-col cols="12" md="6">
            <b-pagination v-model="currentPage" :total-rows="totalCustomers" :per-page="perPage" class="mt-2 justify-content-end" size="sm" />
          </b-col>
        </b-row>
        <div v-if="!filteredCustomers.length && searchQuery" class="text-center">
          <p>No customers found for "{{ searchQuery }}".</p>
        </div>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import { BTable, BCard, BCardHeader, BCardBody, BFormInput, BPagination, BRow, BCol, BBadge } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Orders",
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
    BCard,
    BCardHeader,
    BCardBody,
    BFormInput,
    BPagination,
    BRow,
    BCol,
    BBadge,
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchCustomers();
      }
    },
  },
  data() {
    return {
      title: "Customers",
      sortStates: {},
      customers: [],
      totalCustomers: 0,
      searchQuery: '',
      currentPage: 1,
      perPage: 10,
      dropdownVisible: false,
      dateRange: [],
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        { id: 1, value: 'id', text: '#' },
        { id: 2, value: 'first_name', text: 'First Name' },
        { id: 3, value: 'last_name', text: 'Last Name' },
        { id: 4, value: 'phone_number', text: 'Phone Number' },
        { id: 5, value: 'phone_number_2', text: 'Phone Number 2' },      
        { id: 6, value: 'email', text: 'Email' },
        { id: 7, value: 'customer_id', text: 'Customer Id' },
        { id: 8, value: 'city', text: 'City' },
        { id: 9, value: 'address_1', text: 'Address 1' },
        { id: 10, value: 'address_2', text: 'Address 2' },
        { id: 11, value: 'country', text: 'Country' },
        { id: 12, value: 'is_valid_phone_number', text: 'Is Phone Valid?' },
      ],
      searchParams: {},
    };
  },
  created() {
    this.fetchCustomers();
  },
  computed: {
    visibleColumns() {
      return [
        ...this.selectedColumns.map(column =>
          this.tableFields.find(field => field.key === column)
        ).filter(Boolean),
      ];
    },
    filteredCustomers() {      
      return [...this.customers];
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'first_name', label: 'First Name', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'last_name', label: 'Last Name', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'phone_number', label: 'Phone Number', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'phone_number_2', label: 'Phone Number 2', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'email', label: 'Email', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'customer_id', label: 'Customer Id', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'city', label: 'City', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'address_1', label: 'Address 1', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'address_2', label: 'Address 2', tdClass: 'text-start', thClass: 'text-start' },
        { key: 'country', label: 'Country', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'is_valid_phone_number', label: 'Is Phone Valid?', tdClass: 'text-center', thClass: 'text-center'},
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
        this.fetchCustomers();
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchCustomers();
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedCustomerColumns');
      return savedColumns ? JSON.parse(savedColumns) : [
        'first_name','phone_number', 'email', 'customer_id', 'city'
      ];
    },
    fetchCustomers() {
      this.searchParams.page = this.currentPage;
      this.searchParams.search = this.searchQuery;
      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        this.searchParams.start_date = this.dateRange.start_date;
        this.searchParams.end_date = this.dateRange.end_date;
      } else {
        delete this.searchParams.start_date;
        delete this.searchParams.end_date;
      }

      this.searchParams.sort_by = this.sortStates.sortBy || 'created_at';
      this.searchParams.sort_direction = this.sortStates.sortDirection || 'desc';

      this.searchParams.per_page = this.perPage;
      const params = new URLSearchParams(this.searchParams);
      this.$http.get(`/customers?${params.toString()}`).then(response => {
        this.customers = response.data.customers;
        this.totalCustomers = response.data.total;
      });
    },
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchCustomers();
    },
    viewCustomer(customerId) {
      this.$router.push({ name: 'CustomerDetail', params: { id: customerId } });
    },
    editCustomer(customerId) {
      this.$router.push({ name: 'EditCustomer', params: { id: customerId } });
    },
    deleteCustomer(customerId) {
      this.$http.delete(`/customer/${customerId}`).then(() => {
        this.fetchCustomers();
      });
    },
    onSearchInput() {
      this.fetchCustomers();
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

      this.saveSelectedColumnsToLocalStorage();
      this.fetchCustomers();
    },
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedCustomerColumns', JSON.stringify(this.selectedColumns));
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
    },
  }
};
</script>
