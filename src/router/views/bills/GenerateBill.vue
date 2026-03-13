<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="addBill">
          <b-row class="mb-1">
            <b-col md="4">
              <b-form-input 
                v-model="searchQuery" 
                placeholder="Search expenses..." 
                type="text" 
                class="rounded-0"
                @input="onSearchInput" />
            </b-col>
            <b-col md="8" class="d-flex align-items-center justify-content-end">
              <b-row>
                <b-col md="11" class="p-1">
                  <custom-date-range
                    @set-date="setDate"
                  ></custom-date-range>
                </b-col>
                <b-col md="1" class="p-1">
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
          <b-table 
            :items="filteredExpenses" 
            :fields="visibleColumns" 
            :current-page="currentPage"
            :total-rows="totalExpenses" 
            :responsive="true" 
          >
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
            <template #cell(order_number)="row">
              <span 
                class="copy-btn"
                @click="$helpers.copyTextName(row.item.order_number)" 
                :title="`Click to copy ${row.item.order_number}`">
                {{ row.item.order_number }} <i class="fa fa-copy"></i>
              </span>
            </template>
            <template #cell(select)="row">
              <b-form-checkbox v-model="selectedExpenseIds" @click="selectExpense(row.item.id)" :value="row.item"></b-form-checkbox>
            </template>
            <template #cell(net_amount)="row">
              {{ $helpers.formatCurrency(row.item.net_amount) }}
            </template>
          </b-table>
          <div v-if="!expenses.length && searchQuery" class="text-center">
            <p>No expenses found for "{{ searchQuery }}".</p>
          </div>
          <b-row>
            <b-col cols="12" md="6">
              <EntriesPerPage :total="totalExpenses" :component-name="'expenses'"
                @update-per-page-expenses="onPerPageUpdate">
              </EntriesPerPage>
            </b-col>
            <b-col cols="12" md="6">
              <div class="dataTables_paginate paging_simple_numbers float-end">
                <ul class="pagination  mb-0">
                  <b-pagination 
                    v-model="currentPage" 
                    :total-rows="totalExpenses" 
                    :per-page="perPage"
                    class="mt-2 justify-content-end" size="sm" 
                  />
                </ul>
              </div>
            </b-col>
          </b-row>
          <h4 class="mt-4">Selected Expenses</h4>
          <b-table 
            :items="selectedExpenses" 
            :fields="visibleColumns" 
            responsive
          >
            <template #cell(select)="row">
              <b-button 
                size="sm" 
                variant="danger" 
                @click="deselectExpense(row.item.id)"
              >
                Remove
              </b-button>
            </template>
          </b-table>

          <div v-if="!selectedExpenses.length" class="text-center">
            <p>No selected expenses found for.</p>
          </div>
          <div class="mt-3">
            <p>Total Amount: {{ $helpers.formatCurrency(totalAmount) }}</p>
            <div class="button-group">
              <b-button type="submit" variant="primary">Add Bill</b-button>
              <b-button @click="cancel" variant="secondary">Cancel</b-button>
            </div>
          </div>
        </b-form>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import { BTable, BButton, BCard, BCardBody, BFormInput } from 'bootstrap-vue-next';

export default {
  page: {
    title: "Add Bill",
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
    BCard,
    BCardBody,
    BFormInput,
  },
  data() {
    return {
      title: "Add Bill",
      sortStates: {},
      expenses: [], // Populate this with expenses that haven't Add bills
      totalExpenses: 0,
      currentPage: 1,
      perPage: 10,
      searchQuery: '',
      selectedExpenseIds: [],
      selectedExpenses: [],
      unselectedExpenses: [],
      searchParams: {},
      allExpenses: [],
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        { id: 1, value: 'expense_date', text: 'Expense Date' },
        { id: 2, value: 'expenseType', text: 'Expense Type' },
        { id: 3, value: 'employee', text: 'Employee Name' },
        { id: 4, value: 'utility', text: 'Utility' },
        { id: 5, value: 'order_number', text: 'Order Number' },
        { id: 6, value: 'product_name', text: 'Product Name' },
        { id: 7, value: 'printing_cost', text: 'Printing Cost' },
        { id: 8, value: 'packaging_cost', text: 'Packaging Cost' },
        { id: 9, value: 'misc_cost', text: 'Misc Cost' },
        { id: 10, value: 'tracking_id', text: 'Tracking ID' },
        { id: 11, value: 'shipping_service', text: 'Shipping Service' },
        { id: 12, value: 'month_year', text: 'Month & Year' },
        { id: 13, value: 'amount', text: 'Amount' },
        { id: 14, value: 'quantity', text: 'Quantity' },
        { id: 15, value: 'net_amount', text: 'Net Amount' },
        { id: 16, value: 'notes', text: 'Notes' },
      ],
      dropdownVisible: false,
      dateRange: [],
    };
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchExpenses();
      }
    }
  },
  computed: {
    visibleColumns() {
      return [
        { key: 'select', label: 'Select', sortable: false },
        ...this.selectedColumns
          .map(column => this.tableFields.find(field => field.key === column))
          .filter(Boolean)
      ];
    },
    filteredExpenses() {
      let filtered = [...this.unselectedExpenses] ?? [];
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
    totalAmount() {
      return this.selectedExpenses.reduce((sum, expense) => sum + (Number(expense.net_amount) || 0), 0);
    },
    tableFields() {
      return [
        { key: 'select', label: 'Select', sortable: false, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'expense_date', label: 'Expense Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'expenseType', label: 'Expense Type', formatter: this.formatExpenseTypeLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'employee', label: 'Employee Name', formatter: this.formatEmployeeName, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'utility', label: 'Utility', formatter: this.formatUtilityLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'order_number', label: 'Order Number', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product_name', label: 'Product Name', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'printing_cost', label: 'Printing Cost', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'packaging_cost', label: 'Packaging Cost', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'misc_cost', label: 'Misc Cost', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'tracking_id', label: 'Tracking ID', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'shipping_service', label: 'Shipping Service', formatter: this.formatShippingServiceLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'month_year', label: 'Month & Year', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'amount', label: 'Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'quantity', label: 'Quantity', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'net_amount', label: 'Net Amount', tdClass: 'text-start', thClass: 'text-start'},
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
    setDate(dates){
      this.dateRange = dates;
      this.fetchExpenses();
    },
    deselectExpense(expenseId) {
      if (this.selectedExpenseIds && this.selectedExpenseIds.includes(expenseId)) {
        this.selectedExpenseIds = this.selectedExpenseIds.filter(id => id !== expenseId);
      }
      this.selectedExpenses = this.selectedExpenses.filter(expense => expense.id !== expenseId);
      this.updateExpenseTables();
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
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
    formatShippingServiceLabel(service) {
      return service?.name ?? '';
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
      this.fetchExpenses();
    },
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchExpenses();
    },
    cancel() {
      this.$router.push({ name: 'Bills' });
    },
    async fetchExpenses() {
      this.searchParams.page = this.currentPage;
      this.searchParams.per_page = this.perPage;
      this.searchParams.search = this.searchQuery;
      this.searchParams.sort_by = this.sortStates.sortBy || 'created_at';
      this.searchParams.sort_direction = this.sortStates.sortDirection || 'desc';
      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        this.searchParams.start_date = this.dateRange.start_date;
        this.searchParams.end_date = this.dateRange.end_date;
      } else {
        delete this.searchParams.start_date;
        delete this.searchParams.end_date;
      }

      const params = new URLSearchParams(this.searchParams);

      await this.$http.get(`/bills/expenses?${params.toString()}`)
        .then(response => {
          this.allExpenses = response.data.meta.all_expenses;
          this.expenses = response.data.data;
          this.totalExpenses = response.data.meta.total;
          this.perPage = response.data.meta.per_page;
          this.updateExpenseTables();
        }).catch(error => {
          console.log('error fetchExpenses', error);
        });
    },
    updateExpenseTables() {
      const selectedIds = this.selectedExpenses.map(expense => expense.id);
      this.unselectedExpenses = this.expenses.filter(expense => !selectedIds.includes(expense.id));
    },
    selectExpense(expenseId) {
      this.selectedExpenseIds.push(expenseId);
      const selected = this.unselectedExpenses.find(expense => expense.id === expenseId);
      if (selected) {
        this.selectedExpenses.push(selected);
        this.updateExpenseTables();
      }
    },
    addBill() {
      const billData = {
        total_amount: this.totalAmount,
        expenses: this.selectedExpenseIds,
      };

      this.$http.post('/bills', billData)
        .then(() => {
          this.$router.push({ name: 'Bills' }); // Redirect to bills list after creation
        })
        .catch(error => {
          console.error(error);
        });
    },
    onSearchInput() {
      this.currentPage = 1; // Reset to the first page on new search
      this.fetchExpenses(); // Fetch expenses based on search query
    },
  },
  created() {
    this.fetchExpenses(); // Initially fetch expenses
  },
};
</script>