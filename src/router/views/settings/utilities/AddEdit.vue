<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Utilities', href: '/utilities' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitUtility">
          <!-- utility Name -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Utility Name" label-for="utility-name">
                <b-form-input
                  v-model="utility.name"
                  type="text"
                  required
                  placeholder="Enter utility name"
                ></b-form-input>
                <small v-if="errors.name" class="text-danger">{{ errors.name[0] }}</small>
              </b-form-group>
            </b-col>

            <!-- Status Active (Checkbox) -->
            <b-col cols="12" md="6">
              <b-form-group label="Status Active" label-for="status-active">
                <b-form-checkbox
                  id="status-active"
                  v-model="utility.active"
                >Active</b-form-checkbox>
                <small v-if="errors.active" class="text-danger">{{ errors.active[0] }}</small>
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
import { BCard, BForm, BFormGroup, BFormInput, BButton, BRow, BCol, BFormCheckbox } from 'bootstrap-vue-next';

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
    BFormCheckbox
  },
  data() {
    return {
      utility: {
        name: '',
        active: false,
      },
      errors: {}, // Holds validation errors
      isEditMode: false,
    };
  },
  computed: {
    title() {
      return this.isEditMode ? "Edit Utility" : "Add Utility";
    }
  },
  methods: {
    async fetchUtilityData(id) {
      try {
        const response = await this.$http.get(`/utilities/${id}`);
        let data = response.data.data;
        this.utility.id = data.id;
        this.utility.name = data.name;
        this.utility.active = data.active ? true : false;
      } catch (error) {
        console.error("Error fetching utility data:", error);
      }
    },
    async submitUtility() {
      const formData = new FormData();
      formData.append('name', this.utility.name);
      formData.append('active', this.utility.active ? 1 : 0);  // Ensure active is 1 or 0
      if (this.utility.id) {
        formData.append('_method', 'PUT');
      }

      try {
        const response = this.isEditMode
          ? await this.$http.post(`/utilities/${this.utility.id}`, formData)
          : await this.$http.post('/utilities', formData);

        console.log("utilities submitted successfully:", response.data);
        this.$router.push({ name: 'Utilities' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors; // Handle validation errors
        } else {
          console.error("Error submitting utility:", error);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'Utilities' });
    }
  },
  async mounted() {
    const utilityId = this.$route.params.id; // Get the status id from the route
    this.isEditMode = !!utilityId; // Set edit mode based on id presence
    if (this.isEditMode) {
      await this.fetchUtilityData(utilityId); // Fetch data for editing if id exists
    }
  },
};
</script>
