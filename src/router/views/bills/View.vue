<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: 'Bills', href: '/bills' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-header>
        <div class="button-group right mt-0">
          <b-button @click="goBack" variant="secondary">Back</b-button>
          <b-button @click="addBill" variant="primary">Add</b-button>
        </div>
      </b-card-header>
      <b-card-body>
        <b-row>
          <b-col md="8">
            <p><strong>Bill Date:</strong> {{ billDate }}</p>
            <p>
              <strong>Total Amount: </strong> 
              <span class="amount">
                {{ $helpers.formatCurrency(totalAmount) }}
              </span>
            </p>
          </b-col>
        </b-row>
        <b-row>
          <b-col md="11">
            <h5>Selected Expenses</h5>
          </b-col>
          <b-col md="1" class="text-end">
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
          <b-col md="12">
            <b-table
              :items="billExpenses"
              :fields="visibleColumns"
              :current-page="currentPage"
              :total-rows="totalExpenses"
              :responsive="true"
              class="table-striped table-hover"
            >
            <template #cell(order_number)="row">
              <span 
                class="copy-btn"
                @click="$helpers.copyTextName(row.item.order_number)" 
                :title="`Click to copy ${row.item.order_number}`">
                {{ row.item.order_number }} <i class="fa fa-copy"></i>
              </span>
            </template>
            <template #cell(product_id)="row">
              <span 
                class="copy-btn"
                @click="$helpers.copyTextName(row.item.product_id)" 
                :title="`Click to copy ${row.item.product_id}`">
                {{ row.item.product_id }} <i class="fa fa-copy"></i>
              </span>
            </template>
            <template #cell(net_amount)="row">
              {{ $helpers.formatCurrency(row.item.net_amount) }}
            </template>
            </b-table>
            <div v-if="!billExpenses.length" class="text-center">
              <p>No expenses found for.</p>
            </div>
          </b-col>
          <b-col cols="12" md="6">
            <EntriesPerPage 
              :total="totalExpenses" 
              :component-name="'bill-expenses'"
              @update-per-page-bill-expenses="onPerPageUpdate"
            >
            </EntriesPerPage>
          </b-col>
          <b-col cols="12" md="6">
            <div class="dataTables_paginate paging_simple_numbers float-end">
              <ul class="pagination  mb-0">
                <b-pagination v-model="currentPage" :total-rows="totalExpenses" :per-page="perPage"
                  class="mt-2 justify-content-end" size="sm" />
              </ul>
            </div>
          </b-col>
        </b-row>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import { BTable, BCard, BCardBody } from 'bootstrap-vue-next';

export default {
  page: {
      title: "View Bill",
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
    BCardBody,
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchBillDetails();
      }
    }
  },
  data() {
    return {
      title: "View Bill",
      billDate: '',         // The bill date to be fetched from the API
      billExpenses: [],     // Expenses related to this specific bill
      totalAmount: 0,       // Total amount of the bill
      currentPage: 1,
      perPage: 10,
      totalExpenses: 0,     // The total number of expenses related to the bill
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        { id: 1, value: 'id', text: '#' },
        { id: 2, value: 'expense_date', text: 'Expense Date' },
        { id: 3, value: 'expenseType', text: 'Expense Type' },
        { id: 4, value: 'employee', text: 'Employee Name' },
        { id: 5, value: 'utility', text: 'Utility' },
        { id: 6, value: 'order_number', text: 'Order Number' },
        { id: 7, value: 'product_id', text: 'Product Id' },
        { id: 8, value: 'product_name', text: 'Product Name' },
        { id: 9, value: 'printing_cost', text: 'Printing Cost' },
        { id: 10, value: 'packaging_cost', text: 'Packaging Cost' },
        { id: 11, value: 'misc_cost', text: 'Misc Cost' },
        { id: 12, value: 'tracking_id', text: 'Tracking ID' },
        { id: 13, value: 'shipping_service', text: 'Shipping Service' },
        { id: 14, value: 'month_year', text: 'Month & Year' },
        { id: 15, value: 'amount', text: 'Amount' },
        { id: 16, value: 'quantity', text: 'Quantity' },
        { id: 17, value: 'net_amount', text: 'Net Amount' },
        { id: 18, value: 'notes', text: 'Notes' },
      ],
      dropdownVisible: false,
      searchParams: {},
    };
  },
  computed: {
    visibleColumns() {
      return [
        ...this.selectedColumns
          .map(column => this.tableFields.find(field => field.key === column))
          .filter(Boolean)
      ];
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'expense_date', label: 'Expense Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'expenseType', label: 'Expense Type', formatter: this.formatExpenseTypeLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'employee', label: 'Employee Name', formatter: this.formatEmployeeName, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'utility', label: 'Utility', formatter: this.formatUtilityLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'order_number', label: 'Order Number', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product_id', label: 'Product Id', tdClass: 'text-start', thClass: 'text-start'},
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
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchBillDetails();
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
      this.fetchBillDetails();
    },
    goBack() {
      this.$router.go(-1); // Go back to the previous page
    },
    addBill() {
      this.$router.push({ name: 'GenerateBill' });
    },
    fetchBillDetails() {
      const billId = this.$route.params.id;  // Get the bill ID from the route params
      this.searchParams.page = this.currentPage;
      this.searchParams.per_page = this.perPage;

      const params = new URLSearchParams(this.searchParams);

      this.$http.get(`/bills/${billId}?${params.toString()}`)
        .then(response => {
          const data = response.data;
          this.billDate = data?.bill?.date;                   // Bill date from API
          this.totalAmount = data?.bill?.total_amount;        // Total amount from API
          this.billExpenses = data?.expenses;           // Expenses associated with the bill
          this.totalExpenses = data?.expense_meta?.total;  // Set total number of expenses
          this.perPage = data.expense_meta.per_page;
        })
        .catch(error => {
          console.error(error);
        });
    },
  },
  created() {
    this.fetchBillDetails();  // Fetch the bill details when the component is created
  },
};
</script>
