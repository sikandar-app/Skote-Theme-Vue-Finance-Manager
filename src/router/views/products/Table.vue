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
                <b-form-input v-model="searchQuery" placeholder="Search products..." type="text" class="no-border-radius"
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
                      v-if="$hasPermission(['products-all', 'products-sync'])" 
                      :component-name="'products'" 
                      :is-loading="isLoading" 
                      @call-sync-products="syncProducts"
                      :component-title="'Products'"
                    ></syncing-btn>
                    <b-dropdown id="dropdown-columns" text="" variant="primary" class="filter-dropdown filterbtn me-1"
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
          </b-col>
        </b-row>
      </b-card-header>
      <b-card-body>
        <div class="table-responsive table-hover mb-0">
          <b-table :items="filteredProducts" :fields="visibleColumns" :current-page="currentPage"
            :total-rows="totalProducts" :responsive="true">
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
            <template #head(price)>
              <span @click="onSortChange('price')" class="click-btn">
                Price
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="price"
                ></SortingColumn>
              </span>
            </template>
            <template #head(regular_price)>
              <span @click="onSortChange('regular_price')" class="click-btn">
                Regular Price
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="regular_price"
                ></SortingColumn>
              </span>
            </template>
            <template #head(total_sales)>
              <span @click="onSortChange('total_sales')" class="click-btn">
                Total Sales
                <SortingColumn 
                :sortBy="sortStates?.sortBy"
                :sortDirection="sortStates?.sortDirection"
                columnName="total_sales"
                ></SortingColumn>
              </span>
            </template>
            <template #cell(quantity)="row">
              <b-badge :variant="row.item.quantity > 0 ? 'success' : 'danger'">
                {{row.item.quantity}}
              </b-badge>
            </template>
            <template #cell(name)="row">
              <span :title="`${row.item.name}`">
                {{ row.item.name }}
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
            <template #cell(status)="row">
              <b-badge :variant="$helpers.getStatusVariant(row.item.status)" class="text-capitalize custom-badge">
                {{ row.item.status }}
              </b-badge>
            </template>
          </b-table>
        </div>
        <b-row>
          <b-col cols="12" md="6">
            <EntriesPerPage :total="totalProducts" :component-name="'products'" @update-per-page-products="onPerPageUpdate" />
          </b-col>
          <b-col cols="12" md="6">
            <b-pagination v-model="currentPage" :total-rows="totalProducts" :per-page="perPage" class="mt-2 justify-content-end" size="sm" />
          </b-col>
        </b-row>
        <div v-if="!filteredProducts.length && searchQuery" class="text-center">
          <p>No products found for "{{ searchQuery }}".</p>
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
    title: "Products",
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
    BBadge
  },
  watch: {
    currentPage(val) {
      if (val) {
        this.fetchProducts();
      }
    },
  },
  data() {
    return {
      isLoading:false,
      title: "Products",
      sortStates: {},
      products: [],
      totalProducts: 0,
      searchQuery: '',
      currentPage: 1,
      perPage: 10,
      dropdownVisible: false,
      dateRange: [],
      selectedColumns: this.getSelectedColumnsFromLocalStorage(),
      columnOptions: [
        { id: 1, value: 'id', text: '#' },
        { id: 2, value: 'product_id', text: 'Product ID' },
        { id: 3, value: 'name', text: 'Name' },
        { id: 4, value: 'description', text: 'Description' },
        { id: 5, value: 'short_description', text: 'Short Description' },
        { id: 6, value: 'price', text: 'Price' },
        { id: 7, value: 'regular_price', text: 'Regular Price' },
        { id: 8, value: 'thumbnail_id', text: 'Thumbnail' },
        { id: 9, value: 'total_sales', text: 'Total Sales' },
        { id: 10, value: 'status', text: 'Status' },
        { id: 11, value: 'date_created', text: 'Date Created' }
      ],
      searchParams: {},
      loading: false
    };
  },
  async created() {
    await this.fetchProducts();
  },
  computed: {
    visibleColumns() {
      return [
        ...this.selectedColumns.map(column =>
          this.tableFields.find(field => field.key === column)
        ).filter(Boolean),
      ];
    },
    filteredProducts() {
      let filtered = [...this.products];
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase();
        filtered = filtered.filter(product =>
          Object.keys(product).some(key =>
            String(product[key]).toLowerCase().includes(query)
          )
        );
      }
      return filtered;
    },
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'product_id', label: 'Product ID', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'name', label: 'Name', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'description', label: 'Description', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'short_description', label: 'Short Description', tdClass: 'text-start', thClass: 'text-start'},
        { key: 'price', label: 'Price', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'regular_price', label: 'Regular Price', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'thumbnail_id', label: 'Thumbnail', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'total_sales', label: 'Total Sales', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'status', label: 'Status', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'date_created', label: 'Date Created', tdClass: 'text-start', thClass: 'text-start'}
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
        this.fetchProducts();
    },
    async syncProducts(dateRange, type = ""){
      this.isLoading = true;
      const [startDateStr, endDateStr] = dateRange;
      await this.$http.get(`/products/sync?start_date=${startDateStr}&end_date=${endDateStr}&type=${type}`).then(() => {
        this.fetchProducts();
      }).finally(()=>{
        this.isLoading = false;
      });
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchProducts();
    },
    getSelectedColumnsFromLocalStorage() {
      const savedColumns = localStorage.getItem('selectedProductColumns');
      return savedColumns ? JSON.parse(savedColumns) : [
        'product_id', 'name', 'quantity', 'item_subtotal', 'created_at'
      ];
    },
    async fetchProducts() {
      this.searchParams.page = this.currentPage;
      this.searchParams.search = this.searchQuery;
      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        this.searchParams.start_date = this.dateRange.start_date;
        this.searchParams.end_date = this.dateRange.end_date;
      } else {
        delete this.searchParams.start_date;
        delete this.searchParams.end_date;
      }
      this.searchParams.sort_by = this.sortStates.sortBy || 'date_created';
      this.searchParams.sort_direction = this.sortStates.sortDirection || 'desc';

      this.searchParams.per_page = this.perPage;
      const params = new URLSearchParams(this.searchParams);
      await this.$http.get(`/products?${params.toString()}`).then(response => {
        this.products = response.data.data;
        this.totalProducts = response.data.meta.total;
        this.perPage = response.data.meta.per_page;
      });
    },
    onPerPageUpdate(newPerPage) {
      this.perPage = newPerPage;
      this.fetchProducts();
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
      this.fetchProducts();
    },
    saveSelectedColumnsToLocalStorage() {
      localStorage.setItem('selectedProductColumns', JSON.stringify(this.selectedColumns));
    },
    toggleDropdown() {
      this.dropdownVisible = !this.dropdownVisible;
    },
    onSearchInput() {
      this.currentPage = 1; // Reset to the first page on new search
      this.fetchProducts(); // Fetch expenses based on search query
    },
  }
};
</script>
