<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Shipping Services', href: '/shipping-services' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitShippingService">
          <!-- Shipping Service Name -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Shipping Service Name" label-for="shipping-service-name">
                <b-form-input
                  id="shipping-service-name"
                  v-model="shippingService.name"
                  type="text"
                  required
                  placeholder="Enter shipping service name"
                ></b-form-input>
                <small v-if="errors.name" class="text-danger">{{ errors.name[0] }}</small>
              </b-form-group>
            </b-col>
          </b-row>

          <!-- Submit and Cancel Buttons -->
          <b-row class="mt-3">
            <b-col cols="12" class="text-end">
              <div class="button-group margin-top-zero">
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
      shippingService: {
        name: '',
      },
      errors: {}, // Holds validation errors
      isEditMode: false,
    };
  },
  computed: {
    title() {
      return this.isEditMode ? "Edit Shipping Service" : "Add Shipping Service";
    }
  },
  methods: {
    async fetchShippingServiceData(id) {
      try {
        const response = await this.$http.get(`/shipping-services/${id}`);
        this.shippingService = response.data.data;
      } catch (error) {
        console.error("Error fetching shipping service data:", error);
      }
    },
    async submitShippingService() {
      const formData = new FormData();
      formData.append('name', this.shippingService.name);

      if (this.isEditMode) {
        formData.append('_method', 'PUT');
      }

      try {
        const response = this.isEditMode
          ? await this.$http.post(`/shipping-services/${this.shippingService.id}`, formData)
          : await this.$http.post('/shipping-services', formData);

        console.log("Shipping service submitted successfully:", response.data);
        this.$router.push({ name: 'ShippingServices' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors; // Handle validation errors
        } else {
          console.error("Error submitting shipping service:", error);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'ShippingServices' });
    }
  },
  async mounted() {
    const serviceId = this.$route.params.id; // Get the service id from the route
    this.isEditMode = !!serviceId; // Set edit mode based on id presence
    if (this.isEditMode) {
      await this.fetchShippingServiceData(serviceId); // Fetch data for editing if id exists
    }
  },
};
</script>
