<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Accounts', href: '/accounts' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitAccount">
          <!-- Account Name -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Account Name" label-for="account-name">
                <b-form-input
                  id="account-name"
                  v-model="account.name"
                  type="text"
                  required
                  placeholder="Enter account name"
                ></b-form-input>
                <small v-if="errors.name" class="text-danger">{{ errors.name[0] }}</small>
              </b-form-group>
            </b-col>

            <!-- Additional Fields if Required -->
            <b-col cols="12" md="6">
              <div class="button-group">
                <b-button type="submit" variant="primary">{{ isEditMode ? 'Update' : 'Submit' }}</b-button>
                <b-button @click="cancel" variant="secondary">Cancel</b-button>
              </div>
            </b-col>
          </b-row>

          <!-- Submit and Cancel Buttons -->
          
        </b-form>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BCard, BForm, BFormGroup, BFormInput, BButton } from 'bootstrap-vue-next';

export default {
  components: {
    Layout,
    PageHeader,
    BCard,
    BForm,
    BFormGroup,
    BFormInput,
    BButton,
  },
  data() {
    return {
      account: {
        name: '',
        description: '',
      },
      errors: {}, // Holds validation errors
      isEditMode: false,
    };
  },
  computed: {
    title() {
      return this.isEditMode ? "Edit Account" : "Add Account";
    }
  },
  methods: {
    async fetchAccountData(id) {
      try {
        const response = await this.$http.get(`/accounts/${id}`);
        this.account = response.data.data;
      } catch (error) {
        console.error("Error fetching account data:", error);
      }
    },
    async submitAccount() {
      const formData = new FormData();
      formData.append('name', this.account.name);
      formData.append('description', this.account.description);

      if (this.account.id) {
        formData.append('_method', 'PUT');
      }

      try {
        const response = this.isEditMode
          ? await this.$http.post(`/accounts/${this.account.id}`, formData)
          : await this.$http.post('/accounts', formData);

        console.log("Account submitted successfully:", response.data);
        this.$router.push({ name: 'Accounts' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors; // Handle validation errors
        } else {
          console.error("Error submitting account:", error);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'Accounts' });
    }
  },
  async mounted() {
    const accountId = this.$route.params.id; // Get the account id from the route
    this.isEditMode = !!accountId; // Set edit mode based on id presence
    if (this.isEditMode) {
      await this.fetchAccountData(accountId); // Fetch data for editing if id exists
    }
  },
};
</script>
