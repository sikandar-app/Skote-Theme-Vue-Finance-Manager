<template>
  <Layout>
    <PageHeader :title="`Order Details: ${order?.order_number || 'Loading...'}`" :items="[
      { text: 'Dashboard', href: '/' },
      { text: 'Orders', href: '/orders' },
      { text: 'Details', active: true }
    ]" />
    <div>
      <!-- Order Information -->
      <b-row>
        <b-col cols="12">
          <div class="button-group right mt-0 mb-2 mr-2">
            <b-button @click="goBack" variant="secondary">Back</b-button>
            <b-button @click="addOrder" variant="primary">Add</b-button>
            <b-button @click="editOrder" variant="warning">Edit</b-button>
          </div>
        </b-col>
        <b-col cols="12" md="8">
          <b-col cols="12" md="12" class="p-0">
            <b-row>
              <b-col cols="12" md="4">
                <b-card class="text-center">
                  <h5>{{ order.order_number }}</h5>
                  <p class="text-muted mb-2">Order Number</p>
                </b-card>
              </b-col>
              <b-col cols="12" md="4">
                <b-card class="text-center">
                  <h5>{{ $helpers.formatCurrency(order.amount) }}</h5>
                  <p class="text-muted mb-2">Amount</p>
                </b-card>
              </b-col>
              <b-col cols="12" md="4">
                <b-card class="text-center">
                  <h5>
                    <b-badge :variant="$helpers.getStatusVariant(order?.order_status?.key)"
                      class="text-capitalize custom-badge">
                      {{ order?.order_status?.name }}
                    </b-badge>
                  </h5>
                  <p class="text-muted" style="margin-top: 15px;">Status</p>
                </b-card>
              </b-col>
            </b-row>
          </b-col>
          <b-row>
            <b-col cols="12" md="3">
              <b-card class="text-center">
                <div class="font-size-24 text-primary">
                    <i class="bx bx-money"></i>
                </div>
                <p class="text-muted m-0">Net Amount</p>
                <h5 class="m-0">{{ $helpers.formatCurrency(order.net_amount) }}</h5>
              </b-card>
            </b-col>
            <b-col cols="12" md="3">
              <b-card class="text-center">
                <div class="font-size-24 text-primary">
                    <i class="bx bx-wallet"></i>
                </div>
                <p class="text-muted m-0">total Expenses</p>
                <h5 class="m-0">{{ $helpers.formatCurrency(grandTotal) }}</h5>
              </b-card>
            </b-col>
            <b-col cols="12" md="3">
              <b-card class="text-center">
                <div class="font-size-24 text-primary">
                    <i class="bx bx-dollar-circle"></i>
                </div>
                <p class="text-muted m-0">Total Profit</p>
                <h5 class="m-0">{{ $helpers.formatCurrency(order.net_amount - grandTotal) }}</h5>
              </b-card>
            </b-col>
            <b-col cols="12" md="3">
              <b-card class="text-center">
                <div class="font-size-24 text-primary">
                    <i class="bx bx-analyse"></i>
                </div>
                <p class="text-muted m-0">Profit Ratio</p>
                <h5 class="m-0">{{ amountRatio(order.net_amount , grandTotal) }}%</h5>
              </b-card>
            </b-col>
          </b-row>
          <b-col cols="12" class="p-0">
            <b-card title="Products" class="mb-3" v-if="order?.order_number">
              <products :order-id="order.order_number"></products>
            </b-card>
            <b-card title="Products" class="p-0" v-else>
              <p>No products found</p> 
            </b-card>
            <b-card title="Expenses" class="p-0" v-if="order?.expenses">
              <order-expenses component-name="orders" @update-grand-total-orders="updateGrandTotal" :expenses="order.expenses"></order-expenses>
            </b-card>
            <b-card title="Expenses" class="p-0" v-else>
              <p>No expenses found</p> 
            </b-card>
          </b-col>
        </b-col>
        <b-col cols="12" md="4">
          <b-row>
            <b-col cols="12" md="12">
              <b-card title="Shipping Details" class="mb-3">
                <p><strong>Shipping Service:</strong> {{ order?.shipping_service?.name }}</p>
                <p><strong>Tracking Code:</strong> {{ order.tracking_code }}</p>
                <p><strong>Shipment Cost:</strong> {{ $helpers.formatCurrency(order.shipment_amount) }}</p>
                <p><strong>Total Cost:</strong> {{ $helpers.formatCurrency(order.net_amount) }}</p>
              </b-card>
            </b-col>
            <b-col cols="12" md="12">
              <b-card title="Customer Information">
                <p><strong>Name:</strong> {{ order?.customer?.first_name }}</p>
                <p><strong>Email:</strong> {{ order?.customer?.email }}</p>
                <p><strong>Phone Number:</strong> {{ order?.customer?.phone_number }}</p>
                <p><strong>Phone Number 2:</strong> {{ order?.customer?.phone_number_2}}</p>
                <p><strong>Address:</strong> {{ order?.customer?.address_1 }}</p>
                <p><strong>City:</strong> {{ order?.customer?.city }}</p>
              </b-card>
            </b-col>
          </b-row>
        </b-col>
      </b-row>
    </div>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BCard, BRow, BCol, BButton } from "bootstrap-vue-next";
import OrderExpenses from "@/components/common/OrderExpenses.vue";
import Products from "@/components/common/Products.vue";

export default {
  components: {
    Layout,
    PageHeader,
    BCard,
    BRow,
    BCol,
    BButton,
    OrderExpenses,
    Products
  },
  data() {
    return {
      order: {}, // Order object to hold fetched data
      grandTotal:0
    };
  },
  methods: {
    updateGrandTotal(grandTotal) {
      this.grandTotal = grandTotal;
    },
    async fetchOrderDetails() {
      const orderId = this.$route.params.id; // Get order ID from route
      try {
        const response = await this.$http.get(`/order/${orderId}`);
        this.order = response.data.data;
      } catch (error) {
        console.error("Error fetching order details:", error);
      }
    },
    goBack() {
      this.$router.push({ name: "Orders" });
    },
    addOrder() {
      this.$router.push({ name: 'AddOrder' });
    },
    editOrder() {
      this.$router.push({ name: 'EditOrder', params: { id: this.$route.params.id } });
    },
    amountRatio(netAmount, grandTotal) {
      let profit = netAmount - grandTotal;
      const ratio = (netAmount / profit) * 100;
      return ratio.toFixed(2);
    }
  },
  async mounted() {
    await this.fetchOrderDetails();
  },
};
</script>
