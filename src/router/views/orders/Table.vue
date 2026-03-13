<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title, active: true }]" />
    <!-- Orders Table -->
    <b-card class="mb-4">
      <b-card-header>
        <!-- Filters Row -->
        <b-row class="align-items-center">
          <b-col md="12">
            <b-row class="align-items-center">
              <b-col md="2" class="text-right">
                <b-form-select v-model="selectedStatus" :options="statusesOptions" class="no-border-radius"
                  @change="onStatusesChange">
                  <template #first>
                    <option value="">Any</option>
                  </template>
                </b-form-select>
              </b-col>
              <b-col md="6" class="text-right">
                <b-form-input v-model="searchQuery" placeholder="Search orders..." type="text" class="no-border-radius"
                  @input="onSearchInput" />
              </b-col>
              <b-col md="4" class="d-flex align-items-center justify-content-end">
                <b-row>
                  <b-col md="7" class="p-1">
                    <custom-date-range
                      @set-date="setDate"
                    ></custom-date-range>
                  </b-col>
                  <b-col md="5" class="align-end-flex p-1">
                    <b-button class="rounded-0 me-1" @click="addOrder" variant="primary">
                      <i class="fa fa-plus"></i>
                    </b-button>
                    <syncing-btn  
                      v-if="$hasPermission(['order-all', 'order-trigger-import'])" 
                      :component-name="'orders'"
                      :component-title="'Orders'"
                      :is-loading="isLoading"
                      @call-sync-orders="syncOrder"
                    ></syncing-btn>
                    <b-dropdown id="dropdown-columns" text="" variant="primary" class="filter-dropdown filterbtn"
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
        <div class="row">
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-cart font-size-24 text-warning align-middle me-1"></i>
                </div>
                <div class="text-container">
                  <span class="label">Total Orders</span>
                  <b class="value">{{ totalOrdersData }}</b>
                </div>
              </div>
            </label>
          </div>
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-dollar font-size-24 text-warning align-middle me-1"></i>
                </div>
                <div class="text-container">
                  <span class="label">Total Net Amount</span>
                  <b class="value">{{ $helpers.formatCurrency(totalNetAmount) }}</b>
                </div>
              </div>
            </label>
          </div>
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-check-circle font-size-24 text-warning align-middle me-2"></i>
                </div>
                <div class="text-container">
                  <span class="label">Completed Orders</span>
                  <b class="value">{{ completedOrders }}</b>
                </div>
              </div>
            </label>
          </div>
          <div class="col-sm-3">
            <label class="card-radio-label custom-box">
              <div class="card-radio">
                <div class="icon-container">
                  <i class="bx bx-x-circle font-size-24 text-warning align-middle me-2"></i>
                </div>
                <div class="text-container">
                  <span class="label">Cancelled Orders</span>
                  <b class="value">{{ cancelledOrders }}</b>
                </div>
              </div>
            </label>
          </div>
        </div>
        <div class="table-responsive table-hover mb-0">
          <b-table 
            :items="filteredOrders" 
            :fields="visibleColumns" 
            :current-page="currentPage"
            :total-rows="totalOrders" 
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
            <template #head(net_amount)>
              <span @click="onSortChange('net_amount')" class="click-btn">
                Net Amount
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="net_amount"
                ></SortingColumn>
              </span>
            </template>
            <template #head(profit)>
              <span @click="onSortChange('profit')" class="click-btn">
                Profit
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="profit"
                ></SortingColumn>
              </span>
            </template>
            <template #head(commission)>
              <span @click="onSortChange('commission')" class="click-btn">
                Commission
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="commission"
                ></SortingColumn>
              </span>
            </template>
            <template #head(tracking_code)>
              <span @click="onSortChange('tracking_code')" class="click-btn">
                Tracking Code
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="tracking_code"
                ></SortingColumn>
              </span>
            </template>
            <template #head(shipment_amount)>
              <span @click="onSortChange('shipment_amount')" class="click-btn">
                Shipment Amount
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="shipment_amount"
                ></SortingColumn>
              </span>
            </template>
            <template #head(customer_id)>
              <span @click="onSortChange('customer_id')" class="click-btn">
                Customer Id
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="customer_id"
                ></SortingColumn>
              </span>
            </template>
            <template #cell(order_number)="row">
              <span 
                class="copy-btn" 
                @click="$helpers.redirectToRoute('/order/' + row.item.id)"
                >
                {{ row.item.order_number }}
              </span>
              <span class="copy-btn ms-1" :title="`Click to copy ${row.item.order_number}`">
                <i @click="$helpers.copyTextName(row.item.order_number)" class="fa fa-copy"></i>
              </span>
            </template>
            <template #cell(amount)="row">
              {{ $helpers.formatCurrency(row.item.amount) }}
            </template>
            <template #cell(shipment_amount)="row">
              {{ $helpers.formatCurrency(row.item.shipment_amount) }}
            </template>
            <template #cell(net_amount)="row">
              {{ $helpers.formatCurrency(row.item.net_amount) }}
            </template>
            <template #cell(profit)="row">
              {{ $helpers.formatCurrency(row.item.profit) }}
            </template>
            <template #cell(commission)="row">
              {{ $helpers.formatCurrency(row.item.commission) }}
            </template>
            <template #cell(status)="row">
              <b-badge :variant="$helpers.getStatusVariant(row.item?.order_status?.key ?? row.item.status)"
                class="text-capitalize custom-badge">
                {{ row.item?.order_status?.name ?? row.item.status }}
              </b-badge>
            </template>
            <template #cell(actions)="row">
              <div class="text-center">
                <b-button @click="viewOrder(row.item.id)" class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-eye icon-view"></i>
                </b-button>
                <b-button v-if="$hasPermission(['order-all', 'order-edit'])" @click="editOrder(row.item.id)"
                  class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-edit icon-edit"></i>
                </b-button>
                <b-button v-if="$hasPermission(['order-all', 'order-delete'])" @click="deleteOrder(row.item.id)"
                  class="transparent-button border-0 bg-transparent">
                  <i class="fas fa-trash icon-delete"></i>
                </b-button>
              </div>
            </template>
          </b-table>
        </div>
        <b-row>
          <b-col cols="12" md="6">
            <EntriesPerPage :total="totalOrders" :component-name="'orders'" @update-per-page-orders="onPerPageUpdate">
            </EntriesPerPage>
          </b-col>
          <b-col cols="12" md="6">
            <div class="dataTables_paginate paging_simple_numbers float-end">
              <ul class="pagination  mb-0">
                <!-- pagination -->
                <b-pagination v-model="currentPage" :total-rows="totalOrders" :per-page="perPage"
                  class="mt-2 justify-content-end" size="sm" />
              </ul>
            </div>
          </b-col>
        </b-row>
        <div v-if="!filteredOrders.length && searchQuery" class="text-center">
          <p>No orders found for "{{ searchQuery }}".</p>
        </div>
      </b-card-body>
    </b-card>

    <b-modal v-model="showDeleteModal" title="Confirm Delete" ok-title="Delete" @ok="confirmDelete">
      <p>Are you sure you want to delete this order?</p>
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
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchOrders();
      }
    },
  },
  data() {
    return {
      sortStates: {},
      isLoading:false,
      totalOrdersData: 0,
      totalNetAmount: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      title: "Orders",
      selectedStatus: '',
      VerifiedStatus: '',
      statuses: [],
      orders: [],
      totalOrders: 0,
      currentPage: 1,
      searchQuery: '',
      searchParams: {},
      showDeleteModal: false,
      orderToDelete: null,
      dropdownVisible: false,
      dateRange: [],
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        { id: 1, value: 'id', text: '#' },
        { id: 1, value: 'order_number', text: 'Order Number' },
        { id: 2, value: 'date', text: 'Date' },
        { id: 3, value: 'amount', text: 'Amount' },
        { id: 4, value: 'net_amount', text: 'Net Amount' },
        { id: 5, value: 'profit', text: 'Profit' },
        { id: 6, value: 'commission', text: 'Commission' },
        { id: 7, value: 'shipping_service_id', text: 'Shipping Service' },
        { id: 8, value: 'tracking_code', text: 'Tracking Code' },
        { id: 9, value: 'shipment_amount', text: 'Shipment Amount' },
        { id: 10, value: 'customer_id', text: 'Customer ID' },
        { id: 12, value: 'status', text: 'Status' },
      ],
      perPage: 10,
    };
  },
  created() {
    this.fetchOrders();
    this.loadOrderStatuses();
  },
  computed: {
    statusesOptions() {
      // Map shippingServices to the format required by b-form-select
      return this.statuses.map((type) => ({
        value: type.key,
        text: type.name,
      }));
    },
    visibleColumns() {
      return [
        ...this.selectedColumns.map(column =>
          this.tableFields.find(field => field.key === column)
        ).filter(Boolean),
        { key: 'actions', label: 'Actions', thClass: 'text-center'},
      ];
    },
    filteredOrders() {
      let filtered = [...this.orders];
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(order =>
          Object.keys(order).some(key =>
            String(order[key]).toLowerCase().includes(query)
          )
        );
      }
      return filtered;
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-start', thClass: 'text-start' },
        { key: 'order_number', label: 'Order Number', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'date', label: 'Date', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'amount', label: 'Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'shipment_amount', label: 'Shipment Amount', thClass: 'text-center'},
        { key: 'net_amount', label: 'Net Amount', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'profit', label: 'Profit', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'commission', label: 'Commission', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'shipping_service_id', label: 'Shipping Service', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'tracking_code', label: 'Tracking Code', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'customer_id', label: 'Customer ID', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'status', label: 'Status', tdClass: 'text-center', thClass: 'text-center'},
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
        this.fetchOrders();
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchOrders();
    },
    onPerPageUpdate(newPerPage) {
      // Update perPage and recalculate paginated data
      this.perPage = newPerPage;
      this.fetchOrders();
    },
    loadOrderStatuses() {
      this.$http.get(`/order-statuses`)
        .then(response => {
          this.statuses = response.data.data;
        });
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedOrderColumns');
      return savedColumns ? JSON.parse(savedColumns) : [
        'order_number', 'date', 'amount', 'customer_id', 'status'
      ];
    },
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedOrderColumns', JSON.stringify(this.selectedColumns));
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
      this.fetchOrders();
    },
    fetchOrders() {
      this.searchParams.page = this.currentPage;
      this.searchParams.search = this.searchQuery;
      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        this.searchParams.start_date = this.dateRange.start_date;
        this.searchParams.end_date = this.dateRange.end_date;
      } else {
        delete this.searchParams.start_date;
        delete this.searchParams.end_date;
      }
      
      this.searchParams.sort_by = this.sortStates.sortBy || 'order_number';
      this.searchParams.sort_direction = this.sortStates.sortDirection || 'desc';
       
      this.searchParams.per_page = this.perPage;
      const params = new URLSearchParams(this.searchParams);

      // Fetch orders and statistics
      this.$http.get(`/order?${params.toString()}`)
        .then(response => {
          this.orders = response.data.orders;
          this.totalOrders = response.data.total;
          this.perPage = response.data.per_page;

          // Update statistics
          this.totalOrdersData = response.data.total_orders;
          this.totalNetAmount  = response.data.total_net_amount;
          this.completedOrders = response.data.completed_orders;
          this.cancelledOrders = response.data.cancelled_orders;
        });
    },
    addOrder() {
      this.$router.push({ name: 'AddOrder' });
    },
    async syncOrder(dateRange, type = ""){
      this.isLoading = true;
      const [start_date, end_date] = dateRange;
      await this.$http.get(`/order/trigger-import?start_date=${start_date}&end_date=${end_date}&type=${type}`).then(() => {
        this.fetchOrders();
      }).finally(()=>{
        this.isLoading = false;
      });
    },
    viewOrder(orderId) {
      this.$router.push({ name: 'OrderDetail', params: { id: orderId } });
    },
    editOrder(orderId) {
      this.$router.push({ name: 'EditOrder', params: { id: orderId } });
    },
    deleteOrder(orderId) {
      this.orderToDelete = orderId;
      this.showDeleteModal = true;
    },
    confirmDelete() {
      this.$http.delete(`/order/${this.orderToDelete}`).then(() => {
        this.fetchOrders();
        this.showDeleteModal = false;
      });
    },
    onSearchInput: debounce(function () {
      this.fetchOrders();
    }, 500),
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
    },
    onStatusesChange(key) {
      this.searchParams.status = key;
      this.fetchOrders();
    },
  },
};
</script>
