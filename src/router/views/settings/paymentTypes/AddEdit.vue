<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Payment Types', href: '/payment-types' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitPaymentType">
          <!-- Payment Type Name -->
          <b-row>
            <b-col cols="6" md="4">
              <b-form-group label="Payment Type Name" label-for="payment-type-name">
                <b-form-input
                  id="payment-type-name"
                  v-model="paymentType.name"
                  type="text"
                  required
                  placeholder="Enter payment type name"
                ></b-form-input>
                <small v-if="errors.name" class="text-danger">{{ errors.name[0] }}</small>
              </b-form-group>
            </b-col>
            <b-col cols="6" md="4">
              <b-form-group label="Status" label-for="payment-type-status">
                <b-form-checkbox
                  class="form-check me-2"
                  id="payment-type-status"
                  v-model="paymentType.status"
                >
                </b-form-checkbox>
                <small v-if="errors.status" class="text-danger">{{ errors.status[0] }}</small>
              </b-form-group>
            </b-col>
            <b-col cols="4" class="text-end">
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
  },
  data() {
    return {
      paymentType: {
        name: '',
        status:true
      },
      errors: {}, // Holds validation errors
      isEditMode: false,
    };
  },
  computed: {
    title() {
      return this.isEditMode ? "Edit Payment Type" : "Add Payment Type";
    }
  },
  methods: {
    async fetchPaymentTypeData(id) {
      try {
        const response = await this.$http.get(`/payment-types/${id}`);
        const data = response.data.data;
        this.paymentType.id = data.id;
        this.paymentType.name = data.name;
        this.paymentType.status = data.status == 1 ? true : false;
      } catch (error) {
        console.error("Error fetching payment type data:", error);
      }
    },
    async submitPaymentType() {
      const formData = new FormData();
      formData.append('name', this.paymentType.name);
      formData.append('status', this.paymentType.status ? 1 : 0);

      if (this.paymentType.id) {
        formData.append('_method', 'PUT');
      }

      try {
        const response = this.isEditMode
          ? await this.$http.post(`/payment-types/${this.paymentType.id}`, formData)
          : await this.$http.post('/payment-types', formData);

        console.log("Payment Type submitted successfully:", response.data);
        this.$router.push({ name: 'PaymentTypes' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors; // Handle validation errors
        } else {
          console.error("Error submitting payment type:", error);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'PaymentTypes' });
    }
  },
  async mounted() {
    const paymentTypeId = this.$route.params.id; // Get the payment type id from the route
    this.isEditMode = !!paymentTypeId; // Set edit mode based on id presence
    if (this.isEditMode) {
      await this.fetchPaymentTypeData(paymentTypeId); // Fetch data for editing if id exists
    }
  },
};
</script>
