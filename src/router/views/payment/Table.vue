<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <b-card class="mb-4">
      <b-card-header>
        <b-row class="align-items-center">
          <!-- Search and Date Filter -->
          <b-col md="2" class="text-right">
            <b-form-select
              v-model="selectedPaymentType"
              :options="paymentOptions"
              class="no-border-radius"
              @change="onPaymentTypeChange"
            >
              <template #first>
                <option value="">Any</option>
              </template>
            </b-form-select>
          </b-col>
          <b-col md="2" class="text-right">
            <b-form-select
              v-model="selectedAccount"
              :options="accountOptions"
              class="no-border-radius"
              @change="onAccountChange"
            >
              <template #first>
                <option value="">Any</option>
              </template>
            </b-form-select>
          </b-col>
          <b-col md="2" class="text-right">
            <b-form-select
              v-model="selectedStatus"
              :options="statusOptions"
              class="no-border-radius"
              @change="onStatusChange"
            >
              <template #first>
                <option value="">Any</option>
              </template>
            </b-form-select>
          </b-col>
          <b-col md="2" class="text-right">
            <b-form-input v-model="searchQuery" placeholder="Search Payment..." type="text" @input="onSearchInput" />
          </b-col>
          <b-col md="4" class="d-flex align-items-center justify-content-end">
            <b-row>
              <b-col md="6" class="p-1">
                <custom-date-range
                  @set-date="setDate"
                ></custom-date-range>
              </b-col>
              <b-col md="6" class="align-end-flex p-1">
                <b-button class="rounded-0 me-1" @click="addPayment" variant="primary" v-if="$hasPermission(['payments-all', 'payments-create'])">
                  <i class="fa fa-plus"></i>
                </b-button>
                <b-button class="rounded-0 me-1" @click="exportData('excel')" variant="primary" v-if="$hasPermission(['payments-all', 'payments-export'])">
                  <i class="fa fa-file-excel"></i>                
                </b-button>
                <b-button class="rounded-0 me-1" @click="exportData('pdf')" variant="primary" v-if="$hasPermission(['payments-all', 'payments-export'])">
                  <i class="fa fa-file-pdf"></i>                
                </b-button>
                <b-dropdown id="dropdown-columns" text=" " variant="primary" class="filter-dropdown filterbtn"
                  :visible="dropdownVisible" right>
                  <template #button-content>
                    <i class="fas fa-filter" @click="toggleDropdown"></i>
                  </template>
                  <b-dropdown-item-button v-for="(column, index) in columnOptions" :key="index"
                    @click="toggleColumnSelection(column.value, column.id)">
                    <b-form-checkbox v-model="selectedColumns" :value="column.value">{{ column.text }}</b-form-checkbox>
                  </b-dropdown-item-button>
                </b-dropdown>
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
                  <i class="bx bx-money font-size-24 text-warning align-middle me-1"></i>
                </div>
                <div class="text-container">
                  <span class="label">Total Payments</span>
                  <b class="value">PKR {{ sumOfPayments }}</b>
                </div>
              </div>
            </label>
          </div>
        </div>
        <b-table 
        :items="filteredPayments" 
        :fields="visibleColumns" 
        :current-page="currentPage"
        :total-rows="totalPayments"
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
          <template #head(date_formatted)>
            <span @click="onSortChange('date')" class="click-btn">
              Date
              <SortingColumn 
              :sortBy="sortStates?.sortBy"
              :sortDirection="sortStates?.sortDirection"
              columnName="date"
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
          <template #head(account)>
            <span @click="onSortChange('account_id')" class="click-btn">
              Account
              <i v-if="sortStates?.sortBy === 'account_id'" :class="sortStates?.sortDirection === 'asc' ? 'fa fa-arrow-up' : 'fa fa-arrow-down'"></i>
            </span>
          </template>
          <template #head(status)>
            <span @click="onSortChange('status_id')" class="click-btn">
              Status
              <i v-if="sortStates?.sortBy === 'status_id'" :class="sortStates?.sortDirection === 'asc' ? 'fa fa-arrow-up' : 'fa fa-arrow-down'"></i>
            </span>
          </template>
          <template #head(payment_type)>
            <span @click="onSortChange('payment_type')" class="click-btn">
              Payment Type
              <i v-if="sortStates?.sortBy === 'payment_type'" :class="sortStates?.sortDirection === 'asc' ? 'fa fa-arrow-up' : 'fa fa-arrow-down'"></i>
            </span>
          </template>
          <!-- Actions Column -->
          <template #cell(amount)="row">
            {{ $helpers.formatCurrency(row.item.amount) }}
          </template>
          <template #cell(status)="row">
            <b-badge :variant="$helpers.getStatusVariant(row.item.status.name)" class="text-capitalize custom-badge">
              {{ row.item.status.name }}
            </b-badge>
          </template>
          <template #cell(actions)="row">
            <div class="text-end">
              <b-button @click="approvalPayment(row.item.id)" v-if="$hasPermission(['payments-all', 'payments-approval']) && row.item.status_id != 2"
                class="transparent-button mb-1">
                <i class="fas fa-check-circle" style="color:red"></i>
              </b-button>
              <b-button class="transparent-button mb-1" v-if="$hasPermission(['payments-all', 'payments-approval']) && row.item.status_id == 2">
                <i class="fas fa-check-circle" style="color:green"></i>
              </b-button>

              <b-button @click="viewPayment(row.item.id)" v-if="$hasPermission(['payments-all', 'payments-view'])"
                class="transparent-button">
                <i class="fas fa-eye icon-view"></i>
              </b-button>
              <b-button @click="editPayment(row.item.id)" v-if="$hasPermission(['payments-all', 'payments-edit'])"
                class="transparent-button border-0 bg-transparent">
                <i class="fas fa-edit icon-edit"></i>
              </b-button>
              <b-button v-if="$hasPermission(['payments-all', 'payments-delete'])" @click="deletePayment(row.item.id)"
                class="transparent-button">
                <i class="fas fa-trash icon-delete"></i>
              </b-button>
            </div>
          </template>
        </b-table>
        <b-row>
          <b-col cols="12" md="6">
            <EntriesPerPage :total="totalPayments" :component-name="'payments'" @update-per-page-payments="onPerPageUpdate"></EntriesPerPage>
          </b-col>
          <b-col cols="12" md="6">
            <div class="dataTables_paginate paging_simple_numbers float-end">
              <ul class="pagination  mb-0">
                <b-pagination
                  v-model="currentPage"
                  :total-rows="totalPayments"
                  :per-page="perPage"
                  class="mt-2 justify-content-end"
                  size="sm"
                />
              </ul>
            </div>
          </b-col>
        </b-row>
        <div class="mt-3">
          <strong>Total Amount:</strong> {{ $helpers.formatCurrency(totalAmount) }}
        </div>
      </b-card-body>
    </b-card>

    <!-- Delete Modal -->
    <b-modal v-model="showDeleteModal" title="Confirm Delete" ok-title="Delete" @ok="confirmDelete">
      <p>Are you sure you want to delete this payment?</p>
    </b-modal>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { debounce } from 'lodash';
import { layoutComputed, layoutMethods } from "@/state/helpers";

export default {
  page: {
    title: "Payments",
  },
  components: {
    Layout,
    PageHeader,
  },
  data() {
    return {
      title: "Payments",
      sortStates: {},
      payments: [],
      totalPayments: 0,
      currentPage: 1,
      searchQuery: '',
      dateRange: [],
      showDeleteModal: false,
      paymentToDelete: null,
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        {id:1, value: 'id', text: '#' },
        {id:2, value: 'date_formatted', text: 'Date' },
        {id:3, value: 'amount', text: 'Amount' },
        {id:4, value: 'payment_type', text: 'Payment Type' },
        {id:5, value: 'account', text: 'Account' },
        {id:6, value: 'status', text: 'Status' },
        {id:7, value: 'notes', text: 'Notes' },
      ],
      selectedPaymentType: '',
      selectedAccount: '',
      selectedStatus:'',
      paymentTypes: [],
      accounts: [],
      statuses: [],
      perPage:10,
      sumOfPayments:0
    };
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchPayments();
      }
    }
  },
  created() {
    this.dateRange = this.$helpers.setDateRangeFromURL();
    if (this.dateRange.length == 0) {
      this.fetchPayments();
    }
    this.loadPaymentTypes();
    this.loadAccounts();
    this.loadStatuses();
  },
  computed: {
    ...layoutComputed,
    loader: {
      get() {
        return this.$store ? this.$store.state.layout.loader : {} || {};
      },
      set(value) {
        return this.changeLoaderValue({
          loader: value,
        });
      },
    },
    paymentOptions() {
      // Map expenseTypes to the format required by b-form-select
      return this.paymentTypes.map((type) => ({
        value: type.name,
        text: type.name,
      }));
    },
    accountOptions() {
      return this.accounts.map((type) => ({
        value: type.id,
        text: type.name,
      }));
    },
    statusOptions() {
      // Map expenseTypes to the format required by b-form-select
      return this.statuses.map((type) => ({
        value: type.id,
        text: type.name,
      }));
    },
    totalAmount() {
      return this.filteredPayments.reduce((total, payment) => total + parseFloat(payment.amount), 0); // Adjust decimal places as needed
    },
    visibleColumns() {
      return [
        ...this.selectedColumns
          .map(column => this.tableFields.find(field => field.key === column))
          .filter(Boolean),
        { key: 'actions', label: 'Actions', sortable: false, thClass: 'text-end' },
      ];
    },
    filteredPayments() {
      let filteredPayments = this.payments ? [...this.payments] : [];
      return filteredPayments;
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'date_formatted', label: 'Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'amount', label: 'Amount', formatter: this.formatPayment, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'payment_type', label: 'Payment Type', formatter: this.formatPaymentTypeLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'account', label: 'Account', formatter: this.formatAccountLabel, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'status', label: 'Status', formatter: this.formatStatusLabel, tdClass: 'text-center', thClass: 'text-center'},
        { key: 'notes', label: 'Notes', tdClass: 'text-start', thClass: 'text-start'},
      ];
    },
  },
  methods: {
    ...layoutMethods,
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
            this.sortStates.sortDirection = 'desc';
        }
        this.fetchPayments();
    },
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchPayments();
    },
    onPaymentTypeChange(paymentType) {
      this.selectedPaymentType = paymentType;
      this.fetchPayments();
    },
    onAccountChange(account) {
      this.selectedAccount = account;
      this.fetchPayments();
    },
    onStatusChange(status) {
      this.selectedStatus = status;
      this.fetchPayments();
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedColumns-payments');
      return savedColumns ? JSON.parse(savedColumns) : [
        'date_formatted', 'amount', 'payment_type', 'account', 'status', 'notes'
      ];
    },

    // Save selected columns to localStorage
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedColumns-payments', JSON.stringify(this.selectedColumns));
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
        this.fetchPayments();
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchPayments();
    },
    formatPaymentTypeLabel(res) {
      return res ?? '';
    },
    formatPayment(res) {
      return res ?? '';
    },
    formatAccountLabel(res) {
      return res?.name ?? '';
    },
    formatStatusLabel(res) {
      return res?.name ?? '';
    },
    async fetchPayments() {
      // API call for fetching payments
      const params = new URLSearchParams();
      params.append('page', this.currentPage);
      params.append('per_page', this.perPage);
      params.append('payment_type', this.selectedPaymentType);
      params.append('account_id', this.selectedAccount);
      params.append('status', this.selectedStatus);
      params.append('search', this.searchQuery);
      params.append('sort_by', this.sortStates.sortBy || 'date');
      params.append('sort_direction', this.sortStates.sortDirection || 'asc');

      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        params.append('start_date', this.dateRange.start_date);
        params.append('end_date', this.dateRange.end_date);
      } else {
        params.delete('start_date');
        params.delete('end_date');
      }

      try {
        const response = await this.$http.get('/payments', { params });
        // Check if response data exists and has the expected structure
        if (response?.data) {
          this.payments = response.data.payments;
          this.totalPayments = response.data.total
          this.perPage = response.data.per_page;
          this.sumOfPayments =  response.data.total_payments;
        }
      } catch (error) {
        console.error('Error fetching payments:', error);
      }
    },
    deletePayment(paymentId) {
      this.paymentToDelete = paymentId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/payments/${this.paymentToDelete}`).then(() => {
        this.fetchPayments();
        this.showDeleteModal = false;
        this.paymentToDelete = null;
      });
    },
    addPayment() {
      this.$router.push({ name: 'AddPayment' });
    },
    editPayment(paymentId) {
      this.$router.push({ name: 'EditPayment', params: { id: paymentId } });
    },
    viewPayment(paymentId) {
      this.$router.push({ name: 'ViewPayment', params: { id: paymentId } });
    },
    approvalPayment(paymentId) {
      this.$http.put(`/payments/approval/${paymentId}`).then(() => {
        this.fetchPayments();
      });
    },
    exportData(type) {
      this.loader = { export: true };
      // API for exporting PDF/Excel
      this.$http.get(`/payments/export?type=${type}`, { responseType: 'blob' })
        .then(response => {
          // Create a Blob from the response data
          const blob = new Blob([response.data], { type: type === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

          // Create a link element
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = `payments.${type}`; // Set the filename for the download

          // Append to body, click, and remove
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          this.loader = { export: false };
        })
        .catch(error => {
          console.error('Export error:', error);
          this.loader = { export: false };
        })
    },
    loadPaymentTypes(){
      this.$http.get(`/payment-types`)
        .then(response => {
          this.paymentTypes = response.data.data;
        });
    },
    loadAccounts(){
      this.$http.get(`/accounts`)
        .then(response => {
          this.accounts = response.data.data;
        });
    },
    loadStatuses(){
      this.$http.get(`/statuses`)
        .then(response => {
          this.statuses = response.data.data;
        });
    },
    onSearchInput: debounce(function () {
      this.fetchPayments();
    }, 300),
  },
};
</script>