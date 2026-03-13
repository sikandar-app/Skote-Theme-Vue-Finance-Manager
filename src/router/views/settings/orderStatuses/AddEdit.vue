<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Order Statuses', href: '/order-statuses' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitStatus">
          <!-- Status Name -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Order Status Name" label-for="order-status-name">
                <b-form-input
                  id="order-status-name"
                  v-model="status.name"
                  type="text"
                  required
                  placeholder="Enter order status name"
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
      status: {
        name: '',
      },
      errors: {}, // Holds validation errors
      isEditMode: false,
    };
  },
  computed: {
    title() {
      return this.isEditMode ? "Edit Order Status" : "Add Order Status";
    }
  },
  methods: {
    async fetchStatusData(id) {
      try {
        const response = await this.$http.get(`/order-statuses/${id}`);
        this.status = response.data.data;
      } catch (error) {
        console.error("Error fetching order status data:", error);
      }
    },
    async submitStatus() {
      const formData = new FormData();
      formData.append('name', this.status.name);
      if (this.status.id) {
        formData.append('_method', 'PUT');
      }

      try {
        const response = this.isEditMode
          ? await this.$http.post(`/order-statuses/${this.status.id}`, formData)
          : await this.$http.post('/order-statuses', formData);

        console.log("Status submitted successfully:", response.data);
        this.$router.push({ name: 'orderStatuses' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors; // Handle validation errors
        } else {
          console.error("Error submitting order status:", error);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'orderStatuses' });
    }
  },
  async mounted() {
    const statusId = this.$route.params.id; // Get the status id from the route
    this.isEditMode = !!statusId; // Set edit mode based on id presence
    if (this.isEditMode) {
      await this.fetchStatusData(statusId); // Fetch data for editing if id exists
    }
  },
};
</script>
