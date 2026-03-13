<template>
  <Layout>
    <PageHeader
      :title="`Payment Details: ${payment?.paymentType?.label || 'Loading...'}`"
      :items="[
        { text: 'Dashboard', href: '/' },
        { text: 'Payments', href: '/payments' },
        { text: 'Details', active: true }
      ]"
    />
    <b-container class="mb-4">
      <b-card class="shadow border-0">
        <b-card-header class="text-white d-flex justify-content-between align-items-center">
          <h5 class="mb-0">Payment Information</h5>
          <div class="button-group right mt-0">
            <b-button @click="goBack" variant="secondary">Back</b-button>
            <b-button @click="addPayment" variant="primary" v-if="$hasPermission(['payments-all', 'payments-create'])">Add</b-button>
            <b-button @click="editPayment" variant="warning" v-if="$hasPermission(['payments-all', 'payments-edit'])">Edit</b-button>
          </div>
        </b-card-header>
        <b-card-body>
          <div v-if="payment" class="payment-details">
            <b-row>
              <template v-for="(value, key) in payment" :key="key">
                <b-col md="6"  class="mb-3" v-if="formatLabel(key) && key != 'screenshot'">
                  <div class="info-item">
                    <strong>{{ formatLabel(key) }}:</strong>
                    <span class="ml-2">{{ formatValue(key, value) }}</span>
                  </div>
                </b-col>
              </template>
            </b-row>
          </div>
          <div v-else class="text-center">Loading payment details...</div>
          <!-- Screenshot Section -->
          <div class="screenshot-section mt-4">
            <h6 class="text-center">Screenshot</h6>
            <img 
              v-if="payment?.screenshot" 
              :src="$filePath+payment.screenshot" 
              alt="Payment Screenshot" 
              class="screenshot-img img-fluid rounded" 
            />
            <p v-else class="text-center">No screenshot available.</p>
          </div>
        </b-card-body>
      </b-card>
    </b-container>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";

export default {
  page: {
    title: "Payment Details",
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
  },
  data() {
    return {
      payment: null,
    };
  },
  created() {
    this.fetchPaymentDetails();
  },
  methods: {
    fetchPaymentDetails() {
      const paymentId = this.$route.params.id;
      this.$http.get(`/payments/${paymentId}`)
        .then(response => {
          this.payment = response.data.data;
        });
    },
    formatLabel(key) {
      const labels = {
        id: 'ID',
        date_formatted: 'Payment Date',
        payment_type: 'Payment Type',
        amount: 'Amount',
        account: 'Account',
        status: 'Status',
        notes: 'Notes',
        screenshot: 'Screenshot' // Ensure this is available in the payment object
      };
      return labels[key];
    },
    formatValue(key, value) {
      if (key === 'account' || key === 'status') return value?.name || ''; // Show the label of paymentType
      if (key === 'amount')   return this.$helpers.formatCurrency(value); // Show the label of expenseType object
      return value ?? ''; // Default to 'N/A' if value is null or undefined
    },
    goBack() {
      this.$router.go(-1); // Go back to the previous page
    },
    addPayment() {
      this.$router.push({ name: 'AddPayment' });
    },
    editPayment() {
      this.$router.push({ name: 'EditPayment', params: { id: this.$route.params.id } });
    },
  },
};
</script>

