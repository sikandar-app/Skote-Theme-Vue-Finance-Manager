<template>
  <Layout>
    <PageHeader :title="title" :items="breadcrumbItems" />
    <b-card class="mb-4">
      <b-card-header class="text-white d-flex justify-content-between align-items-center">
        <h5 class="mb-0">Transfer Details</h5>
        <div class="button-group right mt-0">
          <b-button @click="goBack" variant="secondary">Back</b-button>
          <b-button @click="addTransfer" variant="primary" v-if="$hasPermission(['transfers-all', 'transfers-create'])">Add</b-button>
        </div>
      </b-card-header>
      <b-card-body>
        <b-row>
          <b-col md="8">
            <p><strong>Transfer Date:</strong> {{ transferDate || 'Loading...' }}</p>
            <p>
              <strong>Paid Amount:</strong> 
              <span class="amount">{{ $helpers.formatCurrency(paidAmount) }}</span>
            </p>
            <p><strong>Pending Amount:</strong> <span class="amount">{{ $helpers.formatCurrency(pendingAmount) }}</span></p>
          </b-col>
        </b-row>

        <b-row v-if="!loading && totalRecords > 0">
          <b-col md="12">
            <h5>Bills Records</h5>
            <b-table
              :items="billRecords"
              :fields="tableFields"
              :current-page="currentPage"
              :total-rows="totalRecords"
              :responsive="true"
              class="table-striped table-hover"
            >
              <template #cell(total_amount)="row">
                {{ $helpers.formatCurrency(row.item.total_amount) }}
              </template>
              <template #cell(paid_amount)="row">
                {{ $helpers.formatCurrency(row.item.paid_amount) }}
              </template>
              <template #cell(status)="row">
                <b-badge 
                  :variant="$helpers.getStatusVariant(row.item.status)" 
                  class="text-capitalize custom-badge"  
                >
                  {{ row.item.status }}
                </b-badge>
              </template>
            </b-table>
            <b-pagination
              v-if="totalRecords > perPage"
              v-model="currentPage"
              :total-rows="totalRecords"
              :per-page="perPage"
              aria-controls="bills-table"
              class="mt-3"
            />
          </b-col>
        </b-row>

        <!-- Show spinner when loading -->
        <b-row v-if="loading" class="d-flex justify-content-center">
          <b-col md="2">
            <b-spinner class="loading-spinner" small />
            <p>Loading transfer details...</p>
          </b-col>
        </b-row>

        <!-- Show message if there are no records -->
        <b-row v-if="!loading && totalRecords === 0">
          <b-col md="12">
            <p class="text-muted text-center">No bills records found for this transfer.</p>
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
import { BTable, BCard, BCardBody, BPagination, BSpinner } from 'bootstrap-vue-next';

export default {
  page: {
    title: "View Transfer",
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
    BPagination,
    BSpinner,
  },
  data() {
    return {
      title: "View Transfer",
      breadcrumbItems: [
        { text: 'Dashboard', href: '/' },
        { text: 'Transfers', href: '/transfers' },
        { text: this.title, active: true }
      ],
      transferDate: '',         
      billRecords: [],      
      totalAmount: 0,          
      paidAmount: 0,          
      pendingAmount: 0,          
      currentPage: 1,
      perPage: 10,
      totalRecords: 0,       
      loading: false,        // Add a loading state for better UX
    };
  },
  computed: {
    tableFields() {
      return [
        { key: 'id', label: '#', tdClass: 'text-center', thClass: 'text-center'},
        { key: 'date', label: 'Date', sortable: true, tdClass: 'text-start', thClass: 'text-start' },
        { key: 'name', label: 'Name', sortable: true, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'total_amount', label: 'Total Amount', sortable: true, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'paid_amount', label: 'Paid Amount', sortable: true, tdClass: 'text-start', thClass: 'text-start'},
        { key: 'status', label: 'Status', sortable: true, tdClass: 'text-center', thClass: 'text-center'},
      ];
    },
  },
  methods: {
    goBack() {
      this.$router.go(-1); // Go back to the previous page
    },
    addTransfer() {
      this.$router.push({ name: 'AddTransfer' });
    },
    fetchTransferDetails() {
      const transferId = this.$route.params.id;
      this.loading = true;  // Start loading
      this.$http.get(`/transfers/${transferId}`)
        .then(response => {
          let data = response?.data?.data;
          
          if (!data) return;

          this.transferDate = data?.date;
          this.totalAmount = data?.total_amount;
          this.paidAmount = data?.paid_amount;
          this.pendingAmount = data?.pending_amount;
          this.billRecords = data?.bills;
          this.totalRecords = this.billRecords?.length;
        })
        .catch(error => {
          console.error(error);
          this.$bvToast.toast('Failed to fetch transfer details.', {
            title: 'Error',
            variant: 'danger',
            solid: true
          });
        })
        .finally(() => {
          this.loading = false;  // Stop loading
        });
    },
  },
  created() {
    this.fetchTransferDetails();
  },
};
</script>
