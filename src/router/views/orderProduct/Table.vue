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
                <b-form-input v-model="searchQuery" placeholder="Search order products..." type="text" class="no-border-radius"
                  @input="onSearchInput" />
              </b-col>
              <b-col md="8" class="d-flex align-items-center justify-content-end">
                <b-row>
                  <b-col md="8" class="p-1">
                    <custom-date-range
                      @set-date="setDate"
                    ></custom-date-range>
                  </b-col>
                  <b-col md="4" class="align-end-flex p-1">
                    <syncing-btn  
                      v-if="$hasPermission(['order-product-all', 'order-product-sync'])" 
                      :component-name="'orderProducts'"
                      :component-title="'Order Products'"
                      :is-loading="isLoading"
                      @call-sync-orderProducts="syncOrderProducts"
                    ></syncing-btn>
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
                  </b-col>
                </b-row>
              </b-col>
            </b-row>
          </b-col>
        </b-row>
      </b-card-header>
      <b-card-body>
        <div class="table-responsive table-hover mb-0">
          <b-table 
          :items="filteredOrderProducts" 
          :fields="visibleColumns" 
          :current-page="currentPage"
          :total-rows="totalOrderProducts" :responsive="true">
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
            <template #head(order_id)>
              <span @click="onSortChange('order_id')" class="click-btn">
                Order Id
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="order_id"
                ></SortingColumn>
              </span>
            </template>
            <template #head(quantity)>
              <span @click="onSortChange('quantity')" class="click-btn">
                Quantity
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="quantity"
                ></SortingColumn>
              </span>
            </template>
            <template #head(item_subtotal)>
              <span @click="onSortChange('item_subtotal')" class="click-btn">
                Item Subtotal
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="item_subtotal"
                ></SortingColumn>
              </span>
            </template>
            <template #head(order_date)>
              <span @click="onSortChange('order_date')" class="click-btn">
                Order Date
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="order_date"
                ></SortingColumn>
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
            <template #cell(order_id)="row">
              <span 
                class="copy-btn"
                @click="$helpers.copyTextName(row.item.order_id)" 
                :title="`Click to copy ${row.item.order_id}`">
                {{ row.item.order_id }} <i class="fa fa-copy"></i>
              </span>
            </template>
          </b-table>
        </div>
        <b-row>
          <b-col cols="12" md="6">
            <EntriesPerPage :total="totalOrderProducts" :component-name="'orderProducts'" @update-per-page-orderProducts="onPerPageUpdate" />
          </b-col>
          <b-col cols="12" md="6">
            <b-pagination v-model="currentPage" :total-rows="totalOrderProducts" :per-page="perPage" class="mt-2 justify-content-end" size="sm" />
          </b-col>
        </b-row>
        <div v-if="!filteredOrderProducts.length && searchQuery" class="text-center">
          <p>No Order Products found for "{{ searchQuery }}".</p>
        </div>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import { BTable, BCard, BCardHeader, BCardBody, BFormInput, BPagination, BRow, BCol } from 'bootstrap-vue-next';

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
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchOrderProducts();
      }
    },
  },
  data() {
    return {
      title: "Order Products",
      sortStates: {},
      orderProducts: [],
      totalOrderProducts: 0,
      searchQuery: '',
      currentPage: 1,
      perPage: 10,
      dropdownVisible: false,
      dateRange: [],
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        { id: 1, value: 'id', text: '#' },
        { id: 2, value: 'order_id', text: 'Order Id' },
        { id: 3, value: 'product_id', text: 'Product Id' },
        { id: 4, value: 'name', text: 'Name' },
        { id: 5, value: 'quantity', text: 'Quantity' },      
        { id: 6, value: 'item_subtotal', text: 'Item Subtotal' },
        { id: 7, value: 'order_date', text: 'Order Date' },
      ],
      searchParams: {},
      isLoading:false,
    };
  },
  created() {
    this.fetchOrderProducts();
  },
  computed: {
    visibleColumns() {
      return [
        ...this.selectedColumns.map(column =>
          this.tableFields.find(field => field.key === column)
        ).filter(Boolean),
      ];
    },
    filteredOrderProducts() {      
      return [...this.orderProducts];
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'order_id', label: 'Order Id', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product_id', label: 'Product Id', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'name', label: 'Name', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'quantity', label: 'Quantity', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'item_subtotal', label: 'Item Subtotal', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'order_date', label: 'Order Date', tdClass: 'text-start', thClass: 'text-start'},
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
        this.fetchOrderProducts();
    },
    async syncOrderProducts(dateRange, type = ""){
      this.isLoading = true;
      const [start_date, end_date] = dateRange;
      await this.$http.get(`/order-product/sync?start_date=${start_date}&end_date=${end_date}&type=${type}`).then(() => {
        this.fetchOrders();
      }).finally(()=>{
        this.isLoading = false;
      });
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchOrderProducts();
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedOrderProductColumns');
      return savedColumns ? JSON.parse(savedColumns) : [
        'order_id','product_id', 'name', 'quantity', 'item_subtotal'
      ];
    },
    fetchOrderProducts() {
      this.searchParams.page = this.currentPage;
      this.searchParams.search = this.searchQuery;
      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        this.searchParams.start_date = this.dateRange.start_date;
        this.searchParams.end_date = this.dateRange.end_date;
      } else {
        delete this.searchParams.start_date;
        delete this.searchParams.end_date;
      }
      this.searchParams.sort_by = this.sortStates.sortBy || 'order_id';
      this.searchParams.sort_direction = this.sortStates.sortDirection || 'desc';

      this.searchParams.per_page = this.perPage;
      const params = new URLSearchParams(this.searchParams);
      this.$http.get(`/order-product?${params.toString()}`).then(response => {
        this.orderProducts = response.data.data;
        this.totalOrderProducts = response.data.meta.total;
      });
    },
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchOrderProducts();
    },
    onSearchInput() {
      this.fetchOrderProducts();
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
      this.fetchOrderProducts();
    },
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedOrderProductColumns', JSON.stringify(this.selectedColumns));
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
    },
  }
};
</script>
