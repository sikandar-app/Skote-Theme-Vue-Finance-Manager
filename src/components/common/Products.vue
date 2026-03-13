<template>
    <div class="table-responsive table-hover mb-0 expenses-table" >
        <b-table :items="filteredProducts" :fields="visibleColumns" :current-page="currentPage"
            :total-rows="totalProducts" :responsive="true">
            <template #cell(quantity)="row">
                <b-badge :variant="row.item.quantity > 0 ? 'success' : 'danger'">
                    {{ row.item.quantity }}
                </b-badge>
            </template>
            <template #cell(name)="row">
                <span :title="`${row.item.name}`">
                    {{ row.item.name }} 
                </span>
            </template>
            <template #cell(status)="row">
              <b-badge :variant="$helpers.getStatusVariant(row.item.status)"
                class="text-capitalize custom-badge">
                {{ row.item.status }}
              </b-badge>
            </template>
            <template #cell(product_id)="row">
                <span class="copy-btn" @click="$helpers.copyTextName(row.item.product_id)"
                    :title="`Click to copy ${row.item.product_id}`">
                    {{ row.item.product_id }} <i class="fa fa-copy"></i>
                </span>
            </template>
        </b-table>
    </div>
    <div v-if="!filteredProducts.length && searchQuery" class="text-center">
        <p>No products found for "{{ searchQuery }}".</p>
    </div>
</template>

<script>
import { BTable, BBadge } from 'bootstrap-vue-next';
export default {
    props: {
        orderId: {
            type: Number,
            required: true,
        }
    },
    components: {
        BTable,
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
            products: [],
            totalProducts: 0,
            searchQuery: '',
            currentPage: 1,
            perPage: 10,
            dropdownVisible: false,
            dateRange: [],
            selectedColumns: this.getSelectedColumnsFromLocalStorage(),
            columnOptions: [
                { id: 2, value: 'product_id', text: 'Product ID' },
                { id: 3, value: 'name', text: 'Name' },
                { id: 6, value: 'price', text: 'Price' },
                { id: 7, value: 'regular_price', text: 'Regular Price' },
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
                { key: 'product_id', label: 'Product ID', tdClass: 'text-start', thClass: 'text-start'},
                { key: 'name', label: 'Name', tdClass: 'text-start', thClass: 'text-start'},
                { key: 'price', label: 'Price', tdClass: 'text-center', thClass: 'text-center'},
                { key: 'regular_price', label: 'Regular Price', tdClass: 'text-center', thClass: 'text-center'},
            ];
        },
    },
    methods: {
        setDate(dates) {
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
            this.searchParams.per_page = this.perPage;
            const params = new URLSearchParams(this.searchParams);
            await this.$http.get(`/products/order/${this.orderId}?${params.toString()}`).then(response => {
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