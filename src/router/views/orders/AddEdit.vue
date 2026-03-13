<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Orders', href: '/orders' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitOrder">

          <b-row>
            <!-- Order Information -->
            <b-col cols="12" md="7">
              <b-card title="Order Information">
                <b-row>
                  <b-col cols="12" md="6">
                    <b-form-group label="Order Number*" label-for="order-number">
                      <b-form-input
                        id="order-number"
                        v-model="order.order_number"
                        type="text"
                        required
                        placeholder="Enter order number"
                      ></b-form-input>
                      <small v-if="errors.order_number" class="text-danger">{{ errors.order_number[0] }}</small>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12" md="6">
                    <b-form-group label="Date*" label-for="order-date">
                      <b-form-input
                        id="order-date"
                        v-model="order.date"
                        type="date"
                        required
                      ></b-form-input>
                      <small v-if="errors.date" class="text-danger">{{ errors.date[0] }}</small>
                    </b-form-group>
                  </b-col>
                </b-row>
                <b-row>
                  <b-col cols="12" md="6">
                    <b-form-group label="Amount*" label-for="amount">
                      <b-form-input
                        id="amount"
                        v-model="order.amount"
                        placeholder="Enter amount"
                      ></b-form-input>
                      <small v-if="errors.amount" class="text-danger">{{ errors.amount[0] }}</small>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12" md="6">
                    <b-form-group label="Order Status*" label-for="order-status">
                      <b-form-select
                        id="order-status"
                        v-model="order.status"
                        :options="orderStatuses"
                      ></b-form-select>
                      <small v-if="errors.status" class="text-danger">{{ errors.status[0] }}</small>
                    </b-form-group>
                  </b-col>
                </b-row>
                <b-row>
                  <b-col cols="12" md="6">
                    <b-form-group label="Net Amount" label-for="net-amount">
                        <b-form-input
                          id="net-amount"
                          :value="netAmount"
                          readonly
                          placeholder="Net Amount"
                        ></b-form-input>
                        <small v-if="errors.net_amount" class="text-danger">{{ errors.net_amount[0] }}</small>
                      </b-form-group>
                  </b-col>
                </b-row>
              </b-card>
              <b-card title="Products" class="mb-3" v-if="order?.order_number">
                <products :order-id="order.order_number"></products>
              </b-card>
              <b-card title="Products" class="p-0" v-else>
                <p>No products found</p> 
              </b-card>
              <b-card title="Expenses" class="mb-3" v-if="order?.expenses">
                <order-expenses :expenses="order.expenses"></order-expenses>
              </b-card>
              <b-card title="Products" class="p-0" v-else>
                <p>No expenses found</p> 
              </b-card>
            </b-col>
            <b-col cols="12" md="5">
              <b-card title="Shipping Details">
                <b-row class="align-items-center">
                  <b-row>
                    <b-col cols="12" md="6">
                      <b-form-group label="Shipping Service" label-for="shipping-service">
                        <b-form-select
                          id="shipping-service"
                          v-model="order.shipping_service_id"
                          :options="shippingServices"
                        ></b-form-select>
                        <small v-if="errors.shipping_service_id" class="text-danger">{{ errors.shipping_service_id[0] }}</small>
                      </b-form-group>
                    </b-col>
                    <b-col cols="12" md="6">
                      <b-form-group label="Tracking Code" label-for="tracking-code">
                        <b-form-input
                          id="tracking-code"
                          v-model="order.tracking_code"
                          type="text"
                          placeholder="Enter tracking code"
                        ></b-form-input>
                        <small v-if="errors.tracking_code" class="text-danger">{{ errors.tracking_code[0] }}</small>
                      </b-form-group>
                    </b-col>
                  </b-row>
                  <b-row>
                    <b-col cols="12" md="6">
                      <b-form-group label="Shipment Amount" label-for="shipment-amount">
                        <b-form-input
                          id="shipment-amount"
                          v-model="order.shipment_amount"
                          placeholder="Enter shipment amount"
                        ></b-form-input>
                        <small v-if="errors.shipment_amount" class="text-danger">{{ errors.shipment_amount[0] }}</small>
                      </b-form-group>
                    </b-col>
                  </b-row>
                </b-row>
              </b-card>
              <b-card title="Customer Information">
                <b-row>
                  <b-col cols="12" md="12">
                    <b-form-group label="Name" label-for="customer-name">
                      <b-form-input
                        id="customer-name"
                        v-model="order.first_name"
                        type="text"
                        placeholder="Enter name"
                      ></b-form-input>
                      <small v-if="errors.first_name" class="text-danger">{{ errors.first_name[0] }}</small>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12" md="6">
                    <b-form-group label="Phone Number" label-for="customer-phone">
                      <b-form-input
                        id="customer-phone"
                        v-model="order.customer_phone"
                        type="text"
                        placeholder="Enter phone number"
                      ></b-form-input>
                      <small v-if="errors.customer_phone" class="text-danger">{{ errors.customer_phone[0] }}</small>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12" md="6">
                    <b-form-group label="Phone Number 2" label-for="customer-phone-2">
                      <b-form-input
                        id="customer-phone-2"
                        v-model="order.customer_phone_2"
                        type="text"
                        placeholder="Enter phone number 2"
                      ></b-form-input>
                      <small v-if="errors.customer_phone_2" class="text-danger">{{ errors.customer_phone_2[0] }}</small>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12" md="12">
                    <b-form-group label="Address" label-for="customer-address">
                      <b-form-input
                        id="customer-address"
                        v-model="order.customer_address_1"
                        type="text"
                        placeholder="Enter address"
                      ></b-form-input>
                      <small v-if="errors.customer_address_1" class="text-danger">{{ errors.customer_address_1[0] }}</small>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12" md="6">
                    <b-form-group label="City" label-for="customer-city">
                      <b-form-input
                        id="customer-city"
                        v-model="order.customer_city"
                        type="text"
                        placeholder="Enter city"
                      ></b-form-input>
                      <small v-if="errors.customer_city" class="text-danger">{{ errors.customer_city[0] }}</small>
                    </b-form-group>
                  </b-col>
                  <b-col cols="12" md="6">
                    <b-form-group label="Email" label-for="customer-email">
                      <b-form-input
                        id="customer-email"
                        v-model="order.customer_email"
                        type="email"
                        placeholder="Enter email"
                      ></b-form-input>
                      <small v-if="errors.customer_email" class="text-danger">{{ errors.customer_email[0] }}</small>
                    </b-form-group>
                  </b-col>
                </b-row>
              </b-card>
            </b-col>
          </b-row>
          <!-- Submit and Cancel -->
          <b-row class="mt-3">
            <b-col cols="12" class="text-end">
              <div class="button-group">
                <b-button type="submit" variant="primary">{{ isEditMode ? 'Update' : 'Submit' }}</b-button>
                <b-button @click="cancel" variant="secondary">Cancel</b-button>
              </div>
            </b-col>
          </b-row>
        </b-form>
      </b-card-body>
    </b-card>
  </Layout>
</template>


<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BCard, BForm, BFormGroup, BFormInput, BButton, BRow, BCol } from 'bootstrap-vue-next';
import OrderExpenses from "@/components/common/OrderExpenses.vue";
import Products from "@/components/common/Products.vue";

export default {
  components: {
    Layout,
    PageHeader,
    BCard,
    BForm,
    BFormGroup,
    BFormInput,
    BButton,
    BRow,
    BCol,
    OrderExpenses,
    Products
  },
  data() {
    return {
      order: {
        order_number: '',
        amount: '',
        shipment_amount: '',
        shipping_service_id: '',
        tracking_code: '',
        first_name: '',
        customer_email: '',
        customer_city: '',
        customer_address_1: '',
        customer_phone: '',
        customer_phone_2: '',
        date: '',
        status: 'new', // Default value
      },
      errors: {},
      isEditMode: false,
      shippingServices: [],  // Array to hold shipping services
      orderStatuses: [],     // Array to hold order statuses
    };
  },
  computed: {
    title() {
      return this.isEditMode ? "Edit Order" : "Add Order";
    },
    netAmount() {
      // Ensure all values are converted to numbers
      let baseAmount = Number(this.order.amount) || 0; // Default to 0 if invalid
      let total = baseAmount;

      // Add the additional costs after converting them to numbers
      if (Number(this.order.shipment_amount) > 0) {
        total += Number(this.order.shipment_amount);
      }

      // Multiply by quantity (ensure it's a number)
      return total || 0; // Default to 0 if invalid
    },
  },
  methods: {
    async fetchShippingServices() {
      try {
        const response = await this.$http.get('/shipping-services');
        this.shippingServices = response.data.data.map(service => ({
          value: service.id,
          text: service.name
        }));
      } catch (error) {
        console.error("Error fetching shipping services:", error);
      }
    },
    async fetchOrderStatuses() {
      try {
        const response = await this.$http.get('/order-statuses');
        this.orderStatuses = response.data.data.map(status => ({
          value: status.key,
          text: status.name
        }));

      } catch (error) {
        console.error("Error fetching order statuses:", error);
      }
    },
    async fetchOrderData(id) {
      try {
        const response = await this.$http.get(`/order/${id}`);
        this.order = response.data.data;
        
        if (this.order?.customer?.first_name) {
          this.order.first_name = this.order.customer.first_name;
        }

        if (this.order?.customer?.email) {
          this.order.customer_email = this.order.customer.email;
        }

        if (this.order?.customer?.phone_number) {
          this.order.customer_phone = this.order.customer.phone_number;
        }

        if (this.order?.customer?.phone_number_2) {
          this.order.customer_phone_2 = this.order.customer.phone_number_2;
        }

        if (this.order?.customer?.address_1) {
          this.order.customer_address_1 = this.order.customer.address_1;
        }

        if (this.order?.customer?.city) {
          this.order.customer_city = this.order.customer.city;
        }
      } catch (error) {
        console.error("Error fetching order data:", error);
      }
    },
    async submitOrder() {
      const formData = new FormData();
      Object.keys(this.order).forEach((key) => {
        const value = this.order[key] !== null && this.order[key] !== "null" ? this.order[key] : "";
        formData.append(key, value);
      });

      try {
        const response = this.isEditMode
          ? await this.$http.put(`/order/${this.order.id}`, formData)
          : await this.$http.post('/order', formData);

        console.log("Order submitted successfully:", response.data);
        this.$router.push({ name: 'Orders' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.error("Error submitting order:", error.response);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'Orders' });
    }
  },
  async mounted() {
    const orderId = this.$route.params.id; // Get the order id from the route
    this.isEditMode = !!orderId; // Set edit mode based on id presence
    if (this.isEditMode) {
      await this.fetchOrderData(orderId); // Fetch data for editing if id exists
    }
    await this.fetchShippingServices(); // Fetch shipping services on mount
    await this.fetchOrderStatuses();  // Fetch order statuses on mount
  },
};
</script>
