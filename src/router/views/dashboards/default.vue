<template>
  <Layout>
    <PageHeader :title="title" :items="items" />
    <div class="row">
      <!-- Year Selector -->
      <div class="col-md-4 offset-md-8 my-3 mt-0">
        <custom-date-range
          :place-holder="placeholder"
          @set-date="setDate"
        ></custom-date-range>
      </div>
    </div>
    <div class="row">
      <!-- <div class="col-md-3 clickable-card" @click="goToModule('Orders')">
        <div class="card mini-stats-wid">
          <div class="card-body bg-success">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Current Month Orders</p>
                <h4 class="mb-0 text-white-dyo">{{ currentMonthOrders }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-package font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div> -->
      <div class="col-md-3 clickable-card" @click="goToModule('Orders')">
        <div class="card mini-stats-wid">
          <div class="card-body bg-info">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Orders</p>
                <h4 class="mb-0 text-white-dyo">{{ orders }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-cart font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3 clickable-card">
        <div class="card mini-stats-wid">
          <div class="card-body bg-primary">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Sales</p>
                <h4 class="mb-0 text-white-dyo">{{ sales }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-copy-alt font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card mini-stats-wid">
          <div class="card-body bg-warning bg-gradient">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Fulfilment Cost</p>
                <h4 class="mb-0 text-white-dyo">{{ fulfilmentCost }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-package font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Expenses Card -->
      <div class="col-md-3 clickable-card" @click="goToModule('Expenses')">
        <div class="card mini-stats-wid">
          <div class="card-body bg-brightRed">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted fw-medium mb-2">Expenses</p>
                <h4 class="mb-0">{{ expenses }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-wallet font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Transfers Paid Card -->
      <div class="col-md-3 clickable-card" @click="goToModule('Transfers')">
        <div class="card mini-stats-wid">
          <div class="card-body bg-secondary bg-gradient">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Transfers</p>
                <h4 class="mb-0 text-white-dyo">{{ transfers }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-transfer font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Revenue Card -->
      <div class="col-md-3 clickable-card" @click="goToModule('Payments')">
        <div class="card mini-stats-wid">
          <div class="card-body bg-revenue">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted fw-medium mb-2">Payments</p>
                <h4 class="mb-0">{{ payments }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-archive-in font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- <div class="col-md-3">
        <div class="card mini-stats-wid">
          <div class="card-body bg-success bg-gradient">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Expected Gross Profit</p>
                <h4 class="mb-0 text-white-dyo">{{ expectedGrossProfit }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title"><i class="bx bx-trending-up font-size-24"></i></span>
              </div>
            </div>
          </div>
        </div>
      </div> -->
      <div class="col-md-3">
        <div class="card mini-stats-wid">
          <div class="card-body" :class="grossProfit < 0 ? 'bg-danger' :'bg-success'">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Gross Profit</p>
                <h4 class="mb-0 text-white-dyo">{{ $helpers.formatCurrency(grossProfit, true) }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title">
                  <i class="bx font-size-24" :class="grossProfit < 0 ? 'bx-trending-down' :'bx-trending-up'"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-3">
        <div class="card mini-stats-wid">
          <div class="card-body bg-gradient" :class="netProfit < 0 ? 'bg-danger' :'bg-success'">
            <div class="d-flex">
              <div class="flex-grow-1">
                <p class="text-muted text-white-dyo fw-medium mb-2">Net Profit</p>
                <h4 class="mb-0 text-white-dyo">{{ $helpers.formatCurrency(netProfit, true) }}</h4>
              </div>
              <div class="avatar-sm align-self-center mini-stat-icon rounded-circle bg-primary">
                <span class="avatar-title">
                  <i class="bx font-size-24" :class="netProfit < 0 ? 'bx-trending-down' :'bx-trending-up'"></i>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-12">
        <div class="card">
          <div class="card-body">
            <b-tabs pills content-class="p-3 text-muted">
              <b-tab class="border-0" active>
                <template v-slot:title>
                  <span class="d-inline-block d-sm-none">
                    <i class="fas fa-home"></i>
                  </span>
                  <span class="d-none d-sm-inline-block">Orders</span>
                </template>
                <apex-charts ref="ordersChart" type="bar" :options="ordersChartOptions" :series="ordersChartSeries"
                  height="350"></apex-charts>
              </b-tab>
              <b-tab class="border-0">
                <template v-slot:title>
                  <span class="d-inline-block d-sm-none">
                    <i class="fas fa-home"></i>
                  </span>
                  <span class="d-none d-sm-inline-block">Financial Overview</span>
                </template>
                <div class="d-sm-flex flex-wrap">
                  <div class="ms-auto">
                    <ul class="nav nav-pills">
                      <li class="nav-item" v-for="filter in filters" :key="filter.value">
                        <a class="nav-link" :class="{ active: activeFilter === filter.value }" href="#"
                          @click.prevent="updateFilter(filter.value)">
                          {{ filter.label }}
                        </a>
                      </li>
                    </ul>
                  </div>
                </div>
                <apex-charts type="line" :options="chartOptions" :series="chartSeries" height="350"
                  ref="chart"></apex-charts>
              </b-tab>
            </b-tabs>
          </div>
        </div>
      </div>
      <div class="row mt-4">
        <div class="col-12">
          <div class="card">
            <div class="card-body">
              <h4 class="card-title">Monthly Summary</h4>
              <!-- Search Input -->
              <div class="row mb-3">
                <div class="col-md-4">
                  <input type="text" v-model="searchQuery" class="form-control" placeholder="Search..." />
                </div>
              </div>

              <table class="table table-striped">
                <thead>
                  <tr>
                    <th @click="sortTable('label')" class="sortable">Month <span v-if="sortColumn === 'label'">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span></th>
                    <th @click="sortTable('expenses')" class="sortable">Expenses <span v-if="sortColumn === 'expenses'">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span></th>
                    <th @click="sortTable('transferPaid')" class="sortable">Transfers <span v-if="sortColumn === 'transferPaid'">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span></th>
                    <th @click="sortTable('sales')" class="sortable">Sales <span v-if="sortColumn === 'sales'">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span></th>
                    <th @click="sortTable('expectedProfit')" class="sortable">Expected Profit <span v-if="sortColumn === 'expectedProfit'">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span></th>
                    <th @click="sortTable('payments')" class="sortable">Payments <span v-if="sortColumn === 'payments'">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span></th>
                    <th @click="sortTable('net_profit')" class="sortable">Net Profit <span v-if="sortColumn === 'net_profit'">{{ sortOrder === 'asc' ? '▲' : '▼' }}</span></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in sortedData" :key="index">
                    <td>{{ item.label }}</td>
                    <td>{{ $helpers.formatCurrency(item.expenses) }}</td>
                    <td>{{ $helpers.formatCurrency(item.transferPaid) }}</td>
                    <td>{{ $helpers.formatCurrency(item.sales) }}</td>
                    <td>{{ $helpers.formatCurrency(item.expectedProfit) }}</td>
                    <td>{{ $helpers.formatCurrency(item.payments) }}</td>
                    <td>
                      <b-badge :variant="$helpers.getStatusPriceColor(item.net_profit)"
                        class="text-capitalize custom-badge">
                        {{ $helpers.formatCurrency(item.net_profit) }}
                      </b-badge>
                    </td>
                  </tr>
                </tbody>
              </table>

              <!-- Pagination Controls -->
              <!-- Pagination Controls -->
              <nav aria-label="Table Pagination">
                <ul class="pagination pagination-sm justify-content-start mt-2 justify-content-end">
                  <!-- Previous Button -->
                  <li class="page-item" :class="{ disabled: currentPage === 1 }">
                    <a class="page-link" href="#" @click.prevent="changePage(currentPage - 1)">
                      «
                    </a>
                  </li>

                  <!-- First Page -->
                  <li class="page-item" :class="{ active: currentPage === 1 }">
                    <a class="page-link" href="#" @click.prevent="changePage(1)">1</a>
                  </li>

                  <!-- Second Page (if exists) -->
                  <li v-if="totalPages > 1" class="page-item" :class="{ active: currentPage === 2 }">
                    <a class="page-link" href="#" @click.prevent="changePage(2)">2</a>
                  </li>

                  <!-- Ellipsis if needed -->
                  <li v-if="currentPage > 4" class="page-item disabled">
                    <span class="page-link">...</span>
                  </li>

                  <!-- Middle Pages -->
                  <li v-for="page in pageRange" :key="page" class="page-item" :class="{ active: currentPage === page }">
                    <a class="page-link" href="#" @click.prevent="changePage(page)">{{ page }}</a>
                  </li>

                  <!-- Ellipsis before last pages -->
                  <li v-if="currentPage < totalPages - 3" class="page-item disabled">
                    <span class="page-link">...</span>
                  </li>

                  <!-- Last Two Pages -->
                  <li v-if="totalPages > 1" class="page-item" :class="{ active: currentPage === totalPages - 1 }">
                    <a class="page-link" href="#" @click.prevent="changePage(totalPages - 1)">{{ totalPages - 1 }}</a>
                  </li>
                  <li v-if="totalPages > 2" class="page-item" :class="{ active: currentPage === totalPages }">
                    <a class="page-link" href="#" @click.prevent="changePage(totalPages)">{{ totalPages }}</a>
                  </li>

                  <!-- Next Button -->
                  <li class="page-item" :class="{ disabled: currentPage === totalPages }">
                    <a class="page-link" href="#" @click.prevent="changePage(currentPage + 1)">
                      »
                    </a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from "../../layouts/main";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import ApexCharts from "vue3-apexcharts";

export default {
  page: {
    title: "Dashboard",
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
    ApexCharts,
  },
  data() {
    return {
      title: "Dashboard",
      items: [
        {
          text: "Dashboards",
          href: "/",
        },
        {
          text: "Default",
          active: true,
        },
      ],
      orders: 0,
      currentMonthOrders:0,
      sales: 0,
      expenses: 0,
      transfers: 0,
      payments: 0,
      grossProfit: 0,
      fulfilmentCost: 0,
      netProfit: 0,
      expectedGrossProfit: 0,
      chartOptions: {
        chart: {
          id: "performance-overview",
          toolbar: { show: true },
          animations: {
            enabled: true,
            easing: "easeinout",
            speed: 800,
          },
        },
        xaxis: {
          categories: [], // Updated dynamically
          title: { show: false },
        },
        colors: ["#556ee6", "#ff4d4f", "#ffd700", "#00bcd4", "#28a745", "#50a5f1"],
        stroke: { curve: "smooth" },
        dataLabels: { enabled: false },
        yaxis: {
          title: { text: "Amount (in PKR)" },
          labels: {
            formatter: (value) => `PKR ${value?.toLocaleString()}`, // Format y-axis labels
          },
        },
        legend: { position: "top" },
        responsive: [
          {
            breakpoint: 600,
            options: {
              legend: {
                position: "bottom",
              },
            },
          },
        ],
      },
      chartSeries: [], // Store chart data from API
      ordersChartSeries: [],
      ordersChartOptions: {
        chart: {
          id: "performance-orders-overview",
          toolbar: { show: true },
          animations: {
            enabled: true,
            easing: "easeinout",
            speed: 800,
          },
        },
        xaxis: {
          categories: [], // Updated dynamically
          title: { show: false },
        },
        colors: ["#556ee6"],
        stroke: { curve: "smooth" },
        dataLabels: { enabled: false },
        yaxis: {
          title: { text: "Total Orders" },
          labels: {
            formatter: (value) => `${value?.toLocaleString()}`, // Format y-axis labels
          },
        },
        legend: { position: "top" },
        responsive: [
          {
            breakpoint: 600,
            options: {
              legend: {
                position: "bottom",
              },
            },
          },
        ],
      },
      dateRange: [], // Holds the selected date range
      currentPage: 1,
      itemsPerPage: 5, // Show 5 rows per page
      allRecords: [], // Original data fetched from API
      searchQuery: "", // Input field model
      searchParams: {},
      filters: [
        { label: "Weekly", value: "weekly" },
        { label: "Monthly", value: "monthly" },
        { label: "Yearly", value: "yearly" },
      ],
      activeFilter: "monthly", // Default filter
      activeTab: 0,
      dateRangePlaceholder: "Select Date Range",
      sortColumn: "label", // Default sort column
      sortOrder: "asc", // Default sort order
    };
  },
  computed: {
    sortedData() {
      // Sort the full dataset before paginating
      let sorted = [...this.allRecords].sort((a, b) => {
        const valA = a[this.sortColumn];
        const valB = b[this.sortColumn];

        if (typeof valA === "string") {
          return this.sortOrder === "asc"
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        } else {
          return this.sortOrder === "asc" ? valA - valB : valB - valA;
        }
      });

      // Apply pagination AFTER sorting
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return sorted.slice(start, end);
    },
    placeholder(){
      return this.dateRangePlaceholder;
    },
    filteredData() {
      const query = this.searchQuery.toLowerCase();
      // Filter and paginate data
      const filteredRecords = this.allRecords.filter((item) => {
        return (
          String(item.label).toLowerCase().includes(query) ||
          String(item.payments).toLowerCase().includes(query) ||
          String(item.transferPaid).toLowerCase().includes(query) ||
          String(item.expenses).toLowerCase().includes(query) ||
          String(item.sales).toLowerCase().includes(query) ||
          String(item.expectedProfit).toLowerCase().includes(query) ||
          String(item.net_profit).toLowerCase().includes(query)
        );
      });
      const start = (this.currentPage - 1) * this.itemsPerPage;
      const end = start + this.itemsPerPage;
      return filteredRecords.slice(start, end);
    },
    totalPages() {
      return Math.ceil(this.allRecords.length / this.itemsPerPage);
    },
    pageRange() {
      let range = [];

      if (this.totalPages <= 6) {
        // Ensure the array length is at least 1
        if (this.totalPages > 2) {
          range = Array.from({ length: Math.max(1, this.totalPages - 2) }, (_, i) => i + 3);
        }
      } else if (this.currentPage <= 4) {
        range = [3, 4, 5];
      } else if (this.currentPage >= this.totalPages - 3) {
        range = [this.totalPages - 4, this.totalPages - 3, this.totalPages - 2];
      } else {
        range = [this.currentPage - 1, this.currentPage, this.currentPage + 1];
      }

      // Ensure values are within valid range
      return range.filter(page => page > 2 && page < this.totalPages);
    }
  },
  methods: {
    sortTable(column) {
      if (this.sortColumn === column) {
        this.sortOrder = this.sortOrder === "asc" ? "desc" : "asc";
      } else {
        this.sortColumn = column;
        this.sortOrder = "asc";
      }

      // Convert numeric columns to numbers before sorting
      this.allRecords = this.allRecords.map(item => {
        const numericColumns = ['expenses', 'transferPaid', 'sales', 'expectedProfit', 'payments', 'net_profit'];
        if (numericColumns.includes(column)) {
          return {
            ...item,
            [column]: typeof item[column] === 'string' 
              ? parseFloat(item[column].replace(/[^0-9.-]/g, '')) 
              : item[column]
          };
        }
        return item;
      });

      this.currentPage = 1; // Reset to first page after sorting
    },
    updateFilter(filterType) {
      this.searchParams.filter_type = filterType;
      this.activeFilter = filterType;
      this.fetchDashboardData(); // Fetch data from the API
    },
    getCurrentMonthDates() {
      const now = new Date();
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return [firstDay, lastDay];
    },
    goToModule(module) {
      this.$router.push({
        name: module, // the name of the route to navigate to
        query: { ...this.searchParams } // spread the searchParams object as query parameters
      });
    },
    setDate(dates){
      this.dateRange = dates;
      this.fetchDashboardData();
    },
    fetchDashboardData() {
      // Include date range if provided
      if (this.dateRange && this.dateRange.start_date && this.dateRange.end_date) {
        this.searchParams.start_date = this.dateRange.start_date;
        this.searchParams.end_date = this.dateRange.end_date;
      } else {
        delete this.searchParams.start_date;
        delete this.searchParams.end_date;
      }

      // Fetch the data from your API
      const params = new URLSearchParams(this.searchParams);
      this.$http
        .get("/dashboard", { params })
        .then((response) => {
          const { orders, sales, expenses, transfers, payments, gross_profit, fulfilment_cost, net_profit, expected_gross_profit, chart_data, orders_chart_data, start_date, end_date, current_month_orders_count } = response.data;
          this.dateRangePlaceholder = `${start_date} to ${end_date}`;
          // Update summary cards
          this.orders = orders;
          this.currentMonthOrders = current_month_orders_count;
          this.sales = sales;
          this.expenses = expenses;
          this.transfers = transfers;
          this.payments = payments;
          this.grossProfit = gross_profit;
          this.fulfilmentCost = fulfilment_cost;
          this.netProfit = net_profit;
          this.expectedGrossProfit = expected_gross_profit;

          this.ordersChartSeries = [
            {
              name: "Orders",
              data: orders_chart_data.values
            }
          ];
          // Update chart data dynamically
          this.chartSeries = [
            {
              name: "Sales",
              data: chart_data.sales.values,
            },
            {
              name: "Expenses",
              data: chart_data.expenses.values,
            },
            {
              name: "Transfers",
              data: chart_data.transferPaid.values,
            },
            {
              name: "Payments",
              data: chart_data.payments.values,
            },
            {
              name: "Net Profit",
              data: chart_data.net_profit.values,
            },
          ];

          // Update x-axis labels dynamically
          this.chartOptions.xaxis.categories = [...chart_data.payments.labels] // Clone using slice
          this.ordersChartOptions.xaxis.categories = [...orders_chart_data.labels]; // Clone using slice
          this.$nextTick(() => {
            this.$refs.chart.updateOptions(this.chartOptions); // Update the first chart
            this.$refs.ordersChart.updateOptions(this.ordersChartOptions); // Update the second chart
          });
          // Update table data for each month
          this.allRecords = chart_data.payments.labels.map((label, index) => ({
            label, // Month name
            year: this.selectedYear, // Month name
            payments: chart_data.payments.values[index],
            transferPaid: chart_data.transferPaid.values[index],
            sales: chart_data.sales.values[index],
            expectedProfit: chart_data.expectedProfit.values[index],
            expenses: chart_data.expenses.values[index],
            net_profit: chart_data.net_profit.values[index],
          })).sort((a, b) => b.payments - a.payments);
          this.currentPage = 1;
        })
        .catch((error) => {
          console.error("Error fetching dashboard data:", error);
        });
    },
    changePage(page) {
      if (page > 0 && page <= this.totalPages) {
        this.currentPage = page;
      }
    },
  },
  mounted() {
    this.fetchDashboardData(); // Fetch the data for the default date range
  },
};
</script>

<style scoped>
.sortable {
  cursor: pointer;
  user-select: none; /* Prevents text selection */
  position: relative;
  padding-right: 20px; /* Space for sort arrow */
}

.sortable:hover {
  color: #007bff; /* Change text color on hover */
  text-decoration: underline; /* Optional: Underline on hover */
}

.sortable span {
  font-size: 14px;
  margin-left: 5px;
  color: #888;
}

.sortable:hover span {
  color: #007bff; /* Highlight arrow color on hover */
}
</style>