<template>
  <Layout>
    <PageHeader
      :title="`Expense Details: ${expense?.expenseType?.label}`"
      :items="[
        { text: 'Dashboard', href: '/' },
        { text: 'Expenses', href: '/expenses' },
        { text: 'Details', active: true }
      ]"
    />
    <b-card class="mb-4">
      <b-card-header>
        <div class="button-group right mt-0">
          <b-button @click="goBack" variant="secondary">Back</b-button>
          <b-button @click="addExpense" variant="primary">Add</b-button>
          <b-button @click="editExpense" variant="warning">Edit</b-button>
        </div>
      </b-card-header>
      <b-card-body>
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Expense Type" label-for="expense-type">
                <b-form-select
                  :disabled="true"
                  v-model="expenseType"
                  :options="expenseTypeOptions"
                  id="expense-type"
                  @change="onExpenseTypeChange"
                ></b-form-select>
              </b-form-group>
            </b-col>
            <b-col cols="12" md="6">
              <b-form-group label="Expense Date" label-for="expense-date">
                <b-form-input
                  :disabled="true"
                  id="expense-date"
                  v-model="expense.expense_date"
                  placeholder="Enter expense date"
                  type="date"
                ></b-form-input>
              </b-form-group>
            </b-col>
          </b-row>

          <b-row>
            <!-- Order Fields -->
            <b-col cols="12" md="6">
              <b-form-group label="Order Number" label-for="order-number" v-if="showOrderFields || showRefundFields">
                <multiselect 
                  :disabled="true"
                  v-model="expense.order_number" 
                  :options="orderOptions"
                  :searchable="true"
                  :loading="loading" 
                  @search-change="onSearch"
                ></multiselect>
              </b-form-group>
            </b-col>

            <b-col v-if="(showOrderFields && expense.product_name && !expense.product_id) || showProcurementFields" cols="12" :md="expense.product_name && !expense.product_id ? 3 : 6">
              <b-form-group label="Product" label-for="product-name">
                <b-form-input
                  id="product-name"
                  :disabled="true"
                  v-model="expense.product_name"
                  placeholder="Enter product Name"
                ></b-form-input>
              </b-form-group>
            </b-col>
            <b-col v-if="showOrderFields" cols="12" :md="expense.product_name && !expense.product_id ? 3 : 6">
              <b-form-group label="Select Product" label-for="product-select">
                <b-form-select
                  :disabled="true"
                  id="product-select"
                  v-model="expense.product_id" 
                  :options="productOptions"
                  placeholder="Select an product"
                >
                <template #first>
                    <option disabled value="">Select Product</option>
                </template>
                </b-form-select>
              </b-form-group>
            </b-col>
          </b-row>
          <b-row>
            <!-- Employee Fields -->
            <b-col v-if="showEmployeeFields" cols="12" md="6">
              <b-form-group label="Select Employee" label-for="employee-select">
                <b-form-select
                  id="employee-select"
                  :disabled="true"
                  v-model="expense.employee_id"
                  :options="employeeOptions"
                  placeholder="Select an employee"
                ></b-form-select>
              </b-form-group>
            </b-col>

            <b-col v-if="showUtilityFields" cols="12" md="6">
              <b-form-group label="Utility" label-for="utility-select">
                <b-form-select
                  id="utility-select"
                  :disabled="true"
                  v-model="expense.utility_id"
                  :options="utilityOptions"
                  placeholder="Enter utility type"
                ></b-form-select>
              </b-form-group>
            </b-col>

            <b-col v-if="showEmployeeFields || showUtilityFields || showRentFields" cols="12" md="3">
              <b-form-group label="Month" label-for="month">
                <b-form-select
                  id="month"
                  :disabled="true"
                  v-model="expense.month"
                  :options="monthOptions"
                  placeholder="Select month"
                ></b-form-select>
              </b-form-group>
            </b-col>

            <b-col v-if="showEmployeeFields || showUtilityFields || showRentFields" cols="12" md="3">
              <b-form-group label="Year" label-for="year">
                <b-form-select
                  id="year"
                  :disabled="true"
                  v-model="expense.year"
                  :options="yearOptions"
                  placeholder="Select year"
                ></b-form-select>
              </b-form-group>
            </b-col>
          </b-row>

          <b-row>
            <!-- Shipping Fields -->
            <b-col v-if="showShippingFields" cols="12" md="6">
              <b-form-group label="Tracking ID" label-for="tracking-id">
                <b-form-input
                  id="tracking-id"
                  :disabled="true"
                  v-model="expense.tracking_id"
                  placeholder="Enter tracking ID"
                ></b-form-input>
              </b-form-group>
            </b-col>
            <b-col v-if="showShippingFields" cols="12" md="6">
              <b-form-group label="Shipping Service" label-for="shipping-service">
                <b-form-select
                  :disabled="true"
                  v-model="expense.shipping_service_id"
                  :options="shippingServiceOptions"
                  id="shipping-service"
                ></b-form-select>
              </b-form-group>
            </b-col>
          </b-row>

          <b-row>
            <!-- Amount & Quantity -->
            <b-col cols="12" md="4">
              <b-form-group :label="showOrderFields ? 'Product Cost' : 'Amount'" label-for="amount">
                <b-form-input
                  id="amount"
                  :disabled="true"
                  v-model="expense.amount"
                  :placeholder="showOrderFields ? 'Enter Product Cost' : 'Enter Amount'"
                ></b-form-input>
              </b-form-group>
            </b-col>

            <b-col cols="12" md="4">
              <b-form-group label="Quantity" label-for="quantity">
                <b-form-input
                  id="quantity"
                  v-model="expense.quantity"
                  type="number"
                  :disabled="true"
                  placeholder="Enter quantity"
                ></b-form-input>
              </b-form-group>
            </b-col>
            <b-col cols="12" md="4">
              <b-form-group label="Net Amount" label-for="net-amount">
                <b-form-input
                  id="net-amount"
                  :value="netAmount"
                  readonly
                  placeholder="Net Amount"
                  :disabled="true"
                ></b-form-input>
              </b-form-group>
            </b-col>
          </b-row>
          <b-row v-if="showOrderFields">
            <b-col cols="12" md="4">
              <b-form-group label="Printing Cost" label-for="printing-cost">
                <b-form-input
                  v-model="expense.printing_cost"
                  placeholder="Enter Printing Cost"
                  :disabled="true"
                ></b-form-input>
              </b-form-group>
            </b-col>
            <b-col cols="12" md="4">
              <b-form-group label="Packaging Cost" label-for="packaging-cost">
                <b-form-input
                  v-model="expense.packaging_cost"
                  placeholder="Enter Packaging Cost"
                  :disabled="true"
                ></b-form-input>
              </b-form-group>
            </b-col>
            <b-col cols="12" md="4">
              <b-form-group label="Misc Cost" label-for="misc-cost">
                <b-form-input
                  v-model="expense.misc_cost"
                  placeholder="Enter Misc Cost"
                  :disabled="true"
                ></b-form-input>
              </b-form-group>
            </b-col>
          </b-row>
          <!-- Notes -->
          <b-form-group label="Notes" label-for="notes">
            <b-form-textarea
              id="notes"
              v-model="expense.notes"
              placeholder="Enter notes"
              :disabled="true"
              rows="3"
            ></b-form-textarea>
          </b-form-group>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BCard, BFormGroup, BFormInput, BFormSelect, BFormTextarea } from 'bootstrap-vue-next';
import Multiselect from "@vueform/multiselect";

export default {
  components: {
    Layout,
    PageHeader,
    BCard,
    BFormGroup,
    BFormInput,
    BFormSelect,
    BFormTextarea,
    Multiselect
  },
  watch: {
    'expense.order_number': function (newValue) {
      this.fetchProducts(newValue);
    }
  },
  data() {
    return {
      expenseType: null,
      expense: {
        expense_type: null,
        expense_date: new Date().toISOString().substr(0, 10), // Default to today
        order_number: '',
        product_name: null,
        employee_id: null,
        tracking_id: '',
        shipping_service_id: '',
        misc_cost:0,
        packaging_cost:0,
        printing_cost:0,
        month: '',
        year: null,
        amount: '',
        quantity: 1,
        notes: '',
        utility_id: '',
      },
      expenseTypeOptions: [],
      productOptions: [],
      employeeOptions: [],
      utilityOptions: [],
      orderOptions: [],
      shippingServiceOptions: [],
    };
  },
  computed: {
    netAmount() {
      // Ensure all values are converted to numbers
      let baseAmount = Number(this.expense.amount) || 0; // Default to 0 if invalid
      let total = baseAmount;

      // Add the additional costs after converting them to numbers
      if (Number(this.expense.packaging_cost) > 0) {
        total += Number(this.expense.packaging_cost);
      }
      if (Number(this.expense.printing_cost) > 0) {
        total += Number(this.expense.printing_cost);
      }
      if (Number(this.expense.misc_cost) > 0) {
        total += Number(this.expense.misc_cost);
      }

      // Multiply by quantity (ensure it's a number)
      return total * (Number(this.expense.quantity) || 0); // Default to 0 if invalid
    },
    monthOptions() {
      return [
        { value: null, text: 'Select month' },
        { value: 1, text: 'January' },
        { value: 2, text: 'February' },
        { value: 3, text: 'March' },
        { value: 4, text: 'April' },
        { value: 5, text: 'May' },
        { value: 6, text: 'June' },
        { value: 7, text: 'July' },
        { value: 8, text: 'August' },
        { value: 9, text: 'September' },
        { value: 10, text: 'October' },
        { value: 11, text: 'November' },
        { value: 12, text: 'December' },
      ];
    },
    yearOptions() {
      return [
        { value: null, text: 'Select year' },
        { value: 2020, text: 2020 },
        { value: 2021, text: 2021 },
        { value: 2022, text: 2022 },
        { value: 2023, text: 2023 },
        { value: 2024, text: 2024 },
        { value: 2025, text: 2025 },
        { value: 2026, text: 2026 },
        { value: 2027, text: 2027 },
      ];
    },
    showOrderFields() {
      return this.expenseType === 'order_fulfillment';
    },
    showProcurementFields() {
      return this.expenseType === 'procurement';
    },
    showRefundFields() {
      return this.expenseType === 'refund';
    },
    showEmployeeFields() {
      return this.expenseType === 'salary';
    },
    showUtilityFields() {
      return this.expenseType === 'utility';
    },
    showRentFields() {
      return this.expenseType === 'rent';
    },
    showShippingFields() {
      return this.expenseType === 'shipping';
    },
    disableQuantity() {
      return this.expenseType === 'salary' || this.expenseType === 'utility' || this.expenseType === 'rent';
    },
  },
  methods: {
    async onSearch(query) {
      this.fetchOrders(query);
    },
    goBack() {
      this.$router.go(-1); // Go back to the previous page
    },
    addExpense() {
      this.$router.push({ name: 'AddExpense' });
    },
    editExpense() {
      this.$router.push({ name: 'EditExpense', params: { id: this.$route.params.id } });
    },
    async fetchExpenseData(id) {
      try {
        const response = await this.$http.get(`/expenses/${id}`);
        this.expense = response.data.data;
        this.expenseType = this.expense.expense_type;
        if(this.expense.order_number){
          this.fetchOrders(this.expense.order_number);
        }
      } catch (error) {
        console.error("Error fetching expense data:", error);
      }
    },
    onExpenseTypeChange() {
      this.clearFormFields();
    },
    clearFormFields() {
      this.expense.order_number = '';
      this.expense.product_name = null;
      this.expense.employee_id = null;
      this.expense.tracking_id = '';
      this.expense.shipping_service_id = '';
      this.expense.utility_id = null;
      this.expense.month = '';
      this.expense.quantity = 1;
    },
    async fetchExpenseTypes() {
      try {
        const response = await this.$http.get('/expense-types');
        this.expenseTypeOptions = response.data.data.map(type => ({
          value: type.key,
          text: type.label,
        }));
      } catch (error) {
        console.error("Error fetching expense types:", error);
      }
    },
    async fetchProducts(order_id) {
      try {
        if(!order_id) return;
        const response = await this.$http.get(`/products/order/${order_id}`);
        this.productOptions = response.data.data.map(product => ({
          value: product.id,
          text: product.name,
        }));
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    },
    async fetchEmployees() {
      try {
        const response = await this.$http.get('/employees');
        this.employeeOptions = response.data.map(employee => ({
          value: employee.id,
          text: employee.name,
        }));
      } catch (error) {
        console.error("Error fetching employees:", error);
      }
    },
    async fetchUtilities() {
      try {
        const response = await this.$http.get('/utilities');
        this.utilityOptions = response.data.data.map(utility => ({
          value: utility.id,
          text: utility.name,
        }));
      } catch (error) {
        console.error("Error fetching utilities:", error);
      }
    },
    async fetchOrders(orderNumber = "") {
      try {
        const params = new URLSearchParams({order_number:orderNumber});
        const response = await this.$http.get(`/order?${params.toString()}`);
        this.orderOptions = response.data.orders.map(order => ({
          value: order.order_number,
          label: order.order_number,
        }));
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    },
    async fetchShippingServices() {
      try {
        const response = await this.$http.get('/shipping-services');
        this.shippingServiceOptions = response.data.data.map(services => ({
          value: services.id,
          text: services.name,
        }));
      } catch (error) {
        console.error("Error fetching shipping services:", error);
      }
    },
    cancel() {
      this.$router.push({ name: 'Expenses' });
    }
  },
  async mounted() {
    const expenseId = this.$route.params.id; // Get the expense id from the route
    await this.fetchExpenseData(expenseId); // Fetch data for editing if id exists
    await this.fetchExpenseTypes();
    await this.fetchEmployees();
    await this.fetchUtilities();
    await this.fetchOrders();
    await this.fetchShippingServices();
  },
};
</script>
