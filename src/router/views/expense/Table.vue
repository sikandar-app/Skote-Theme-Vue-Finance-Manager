<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-header>
        <b-row class="align-items-center">
          <b-col md="12">
            <b-row class="align-items-center">
              <!-- Date Range Picker -->
              <b-col md="2" class="text-right">
                <b-form-select
                  v-model="selectedExpenseType"
                  :options="expenseOptions"
                  class="no-border-radius"
                  @change="onExpenseTypeChange"
                >
                  <template #first>
                    <option value="">Any</option>
                  </template>
                </b-form-select>
              </b-col>
              <b-col md="4" class="text-right">
                <b-form-input
                  v-model="searchQuery"
                  placeholder="Search expenses..."
                  type="text"
                  class="no-border-radius"
                  @input="onSearchInput"
                />
              </b-col>
              <b-col md="6" class="d-flex align-items-center justify-content-end">
                <b-row>
                  <b-col md="8" class="p-1">
                    <custom-date-range
                      @set-date="setDate"
                    ></custom-date-range>
                  </b-col>
                  <b-col md="4" class="align-end-flex p-1">
                    <b-button class="rounded-0 me-1" @click="addExpense" variant="primary" v-if="$hasPermission(['expenses-all', 'expenses-create'])">
                      <i class="fa fa-plus"></i>
                    </b-button>
                    <b-dropdown id="dropdown-columns" text=" " variant="primary" class="filter-dropdown filterbtn" :visible="dropdownVisible" right>
                      <template #button-content>
                        <i class="fas fa-filter"  @click="toggleDropdown"></i>
                      </template>
                      <b-dropdown-item-button
                        v-for="(column, index) in columnOptions"
                        :key="index"
                        @click="toggleColumnSelection(column.value, column.id)"
                      >
                        <b-form-checkbox v-model="selectedColumns" :value="column.value">{{ column.text }}</b-form-checkbox>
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
        <div class="row">
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-credit-card font-size-24 text-warning align-middle me-1"></i>
                </div>
                <div class="text-container">
                  <span class="label">Total Expenses</span>
                  <b class="value">{{ $helpers.formatCurrency(totalExpensesNetAmount) }}</b>
                </div>
              </div>
            </label>
          </div>
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-check-shield font-size-24 text-warning align-middle me-1"></i>
                </div>
                <div class="text-container">
                  <span class="label">Order Fulfillment</span>
                  <b class="value">{{ $helpers.formatCurrency(fulfillmentTotalAmount) }}</b>
                </div>
              </div>
            </label>
          </div>
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-money font-size-24 text-warning align-middle me-1"></i>
                </div>
                <div class="text-container">
                  <span class="label">Salary</span>
                  <b class="value">{{ $helpers.formatCurrency(salaryTotalAmount) }}</b>
                </div>
              </div>
            </label>
          </div>
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-dots-vertical font-size-24 text-warning align-middle me-1"></i>
                </div>
                <div class="text-container">
                  <span class="label">Others</span>
                  <b class="value">{{ $helpers.formatCurrency(othersTotalAmount) }}</b>
                </div>
              </div>
            </label>
          </div>
        </div>
        <b-table
          :items="filteredExpenses"
          :fields="visibleColumns"
          :current-page="currentPage"
          :total-rows="totalExpenses"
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
          <template #head(expense_date)>
            <span @click="onSortChange('expense_date')" class="click-btn">
              Expense Date
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="expense_date"
              ></SortingColumn>
            </span>
          </template>
          <template #head(amount)>
            <span @click="onSortChange('amount')" class="click-btn">
              Amount
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="amount"
              ></SortingColumn>
            </span>
          </template>
          <template #head(order_number)>
            <span @click="onSortChange('order_number')" class="click-btn">
              Order Number
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="order_number"
              ></SortingColumn>
            </span>
          </template>
          <template #head(product_id)>
            <span @click="onSortChange('product_id')" class="click-btn">
              Product Id
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="product_id"
              ></SortingColumn>
            </span>
          </template>
          <template #cell(net_amount)="row">
            {{ $helpers.formatCurrency(row.item.net_amount) }}
          </template>
          <template #cell(amount)="row">
            {{ $helpers.formatCurrency(row.item.amount) }}
          </template>
          <template #cell(is_valid)="row">
              <b-badge :variant="$helpers.getStatusVariant(row.item.is_valid)"
                class="text-capitalize custom-badge">
                {{ row.item.is_valid ? 'Valid':"Invalid" }}
              </b-badge>
            </template>
          <template #cell(actions)="row" >
            <div class="text-end">
              <b-button title="Missing product ID needs to be updated." v-if="row.item.expense_type == 'order_fulfillment' && !row.item.product_id && row.item.product_name" class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-exclamation icon-up-arrow-circle"></i>
              </b-button>
              <b-button @click="viewExpense(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-eye icon-view"></i>
              </b-button>
              <b-button v-if="!row.item.bill_id && $hasPermission(['expenses-all', 'expenses-edit'])" @click="editExpense(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button>
              <b-button v-if="!row.item.bill_id && $hasPermission(['expenses-all', 'expenses-delete'])" @click="deleteExpense(row.item.id)" class="transparent-button border-0 bg-transparent">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>

        <div v-if="!filteredExpenses.length && searchQuery" class="text-center">
          <p>No expenses found for "{{ searchQuery }}".</p>
        </div>
        <b-row>
          <b-col cols="12" md="6">
            <EntriesPerPage :total="totalExpenses" :component-name="'expenses'" @update-per-page-expenses="onPerPageUpdate"></EntriesPerPage>
          </b-col>
          <b-col cols="12" md="6">
            <div class="dataTables_paginate paging_simple_numbers float-end">
              <ul class="pagination  mb-0">
                <b-pagination
                  v-model="currentPage"
                  :total-rows="totalExpenses"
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

    <b-modal
      v-model="showDeleteModal"
      title="Confirm Delete"
      ok-title="Delete"
      @ok="confirmDelete"
    >
      <p>Are you sure you want to delete this expense?</p>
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
    title: "Expenses",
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
      title: "Expenses",
      sortStates: {},
      totalExpensesNetAmount:0,
      selectedExpenseType: '',
      expenseTypes: [],
      expenses: [],
      totalExpenses: 0,
      currentPage: 1,
      searchQuery: '',
      searchParams: {},
      showDeleteModal: false,
      expenseToDelete: null,
      dropdownVisible: false,
      dateRange: [],
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        {id: 1, value: 'id', text: '#' },
        {id: 2, value: 'expense_date', text: 'Expense Date' },
        {id: 3, value: 'expenseType', text: 'Expense Type' },
        {id: 4, value: 'employee', text: 'Employee Name' },
        {id: 5, value: 'utility', text: 'Utility' },
        {id: 6, value: 'order_number', text: 'Order Number' },
        {id: 7, value: 'product_name', text: 'Product Name' },
        {id: 8, value: 'product', text: 'Product' },
        {id: 9, value: 'product_id', text: 'Product ID' },
        {id: 10, value: 'printing_cost', text: 'Printing Cost' },
        {id: 11, value: 'packaging_cost', text: 'Packaging Cost' },
        {id: 12, value: 'misc_cost', text: 'Misc Cost' },
        {id: 13, value: 'tracking_id', text: 'Tracking ID' },
        {id: 14, value: 'shipping_service', text: 'Shipping Service' },
        {id: 15, value: 'month_year', text: 'Month & Year' },
        {id: 16, value: 'amount', text: 'Amount' },
        {id: 17, value: 'quantity', text: 'Quantity' },
        {id: 18, value: 'net_amount', text: 'Net Amount' },
        {id: 19, value: 'is_valid', text: 'Valid' },
        {id: 20, value: 'notes', text: 'Notes' },
      ],
      perPage:10,
      fulfillmentTotalAmount:0,
      salaryTotalAmount:0,
      othersTotalAmount:0,
    };
  },
  watch: {
    currentPage(val){
      if(val){
        this.fetchExpenses(this.searchQuery);
      }
    }
  },
  created() {
    this.dateRange = this.$helpers.setDateRangeFromURL();
    if(this.dateRange.length == 0){
      this.fetchExpenses();
    }
    this.loadExpenseType();
  },
  computed: {
    expenseOptions() {
      // Map expenseTypes to the format required by b-form-select
      return this.expenseTypes.map((type) => ({
        value: type.key,
        text: type.label,
      }));
    },
    visibleColumns() {
      return [
        ...this.selectedColumns
          .map(column => this.tableFields.find(field => field.key === column))
          .filter(Boolean),
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' }, 
      ];
    },
    filteredExpenses() {
      let filtered = [...this.expenses] ?? [];
      // Apply search query filter
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(expense =>
          Object.keys(expense).some(key =>
            String(expense[key]).toLowerCase().includes(query)
          )
        );
      }

      return filtered;
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'expense_date', label: 'Expense Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'expenseType', label: 'Expense Type', formatter: this.formatExpenseTypeLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'employee', label: 'Employee Name', formatter: this.formatEmployeeName, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'utility', label: 'Utility', formatter: this.formatUtilityLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'order_number', label: 'Order Number', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product_name', label: 'Product Name', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product', label: 'Product', formatter: this.formatProduct, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product_id', label: 'Product_id', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'printing_cost', label: 'Printing Cost', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'packaging_cost', label: 'Packaging Cost', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'misc_cost', label: 'Misc Cost', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'tracking_id', label: 'Tracking ID', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'shipping_service', label: 'Shipping Service', formatter: this.formatShippingServiceLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'month_year', label: 'Month & Year', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'amount', label: 'Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'quantity', label: 'Quantity', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'net_amount', label: 'Net Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'is_valid', label: 'Valid', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'notes', label: 'Notes', tdClass: 'text-start', thClass: 'text-start'},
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
        this.fetchExpenses();
    },
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchExpenses(this.searchQuery);
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedColumns');
      return savedColumns ? JSON.parse(savedColumns) : [
        'expense_date', 'expenseType', 'amount', 'quantity', 'net_amount', 'order_number', 'employee', 'month_year'
      ];
    },
    
    // Save selected columns to localStorage
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedColumns', JSON.stringify(this.selectedColumns));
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
      this.fetchExpenses(this.searchQuery);
    },
    onExpenseTypeChange(type) {
      this.searchParams.expense_type = type;
      this.fetchExpenses(this.searchQuery);
    },
    loadExpenseType(){
      this.$http.get(`/expense-types`)
        .then(response => {
          this.expenseTypes = response.data.data;
        });
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchExpenses();
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
    },
    fetchExpenses(search = '') {
      this.searchParams.page = this.currentPage;
      this.searchParams.search = search;
      // Date range params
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

      // Call API with filtering parameters
      this.$http.get(`/expenses?${params.toString()}`)
        .then(response => {
          this.expenses = response.data.expenses;
          this.totalExpenses = response.data.total;
          this.perPage = response.data.per_page;
          this.totalExpensesNetAmount = response.data.total_net_amount;
          this.fulfillmentTotalAmount = response.data.fulfillment_total_net_amount;
          this.salaryTotalAmount = response.data.salary_total_net_amount;
          this.othersTotalAmount = response.data.others_total_net_amount;
        });
    },
    formatEmployeeName(employee) {
      return employee?.name ?? '';
    },
    formatExpenseTypeLabel(expenseType) {
      return expenseType?.label ?? '';
    },
    formatUtilityLabel(utility) {
      return utility?.name ?? '';
    },
    formatProduct(product) {
      return product?.name ?? '';
    },
    formatShippingServiceLabel(service) {
      return service?.name ?? '';
    },
    deleteExpense(expenseId) {
      this.expenseToDelete = expenseId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/expenses/${this.expenseToDelete}`).then(() => {
        this.fetchExpenses(this.searchQuery);
        this.showDeleteModal = false;
        this.expenseToDelete = null;
      });
    },
    viewExpense(expenseId) {
      this.$router.push({ name: 'ExpenseDetail', params: { id: expenseId } });
    },
    editExpense(expenseId) {
      this.$router.push({ name: 'EditExpense', params: { id: expenseId } });
    },
    addExpense() {
      this.$router.push({ name: 'AddExpense' });
    },
    onSearchInput: debounce(function () {
      this.fetchExpenses(this.searchQuery);
    }, 500),
  },
};
</script>