<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Expense Types', href: '/expense-types' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitExpenseType">
          <!-- Expense Type Label -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Expense Type Label" label-for="expense-type-label">
                <b-form-input
                  v-model="expenseType.label"
                  type="text"
                  required
                  placeholder="Enter expense type label"
                ></b-form-input>
                <small v-if="errors.label" class="text-danger">{{ errors.label[0] }}</small>
              </b-form-group>
            </b-col>

            <!-- Key -->
            <b-col cols="12" md="6">
              <b-form-group label="Key" label-for="key">
                <b-form-input
                  v-model="expenseType.key"
                  type="text"
                  required
                  placeholder="Enter key"
                ></b-form-input>
                <small v-if="errors.key" class="text-danger">{{ errors.key[0] }}</small>
              </b-form-group>
            </b-col>
          </b-row>

          <!-- Quantity Disabled (Checkbox) -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Quantity Disabled" label-for="quantity-disabled">
                <b-form-checkbox
                  id="quantity-disabled"
                  v-model="expenseType.quantity_disabled"
                >Disabled</b-form-checkbox>
                <small v-if="errors.quantity_disabled" class="text-danger">{{ errors.quantity_disabled[0] }}</small>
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
      expenseType: {
        label: '',
        key: '',
        quantity_disabled: false,
      },
      errors: {}, // Holds validation errors
      isEditMode: false,
    };
  },
  computed: {
    title() {
      return this.isEditMode ? "Edit Expense Type" : "Add Expense Type";
    }
  },
  methods: {
    async fetchExpenseTypeData(id) {
      try {
        const response = await this.$http.get(`/expense-types/${id}`);
        let data = response.data.data;
        this.expenseType.id = data.id;
        this.expenseType.label = data.label;
        this.expenseType.key = data.key;
        this.expenseType.quantity_disabled = data.quantity_disabled ? true : false;
      } catch (error) {
        console.error("Error fetching expense type data:", error);
      }
    },
    async submitExpenseType() {
      const formData = new FormData();
      formData.append('label', this.expenseType.label);
      formData.append('key', this.expenseType.key);
      formData.append('quantity_disabled', this.expenseType.quantity_disabled ? 1 : 0); // Ensure it's 1 or 0

      if (this.expenseType.id) {
        formData.append('_method', 'PUT');
      }

      try {
        const response = this.isEditMode
          ? await this.$http.post(`/expense-types/${this.expenseType.id}`, formData)
          : await this.$http.post('/expense-types', formData);

        console.log("Expense type submitted successfully:", response.data);
        this.$router.push({ name: 'ExpenseTypes' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors; // Handle validation errors
        } else {
          console.error("Error submitting expense type:", error);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'ExpenseTypes' });
    }
  },
  async mounted() {
    const expenseTypeId = this.$route.params.id; // Get the ID from the route
    this.isEditMode = !!expenseTypeId; // Set edit mode based on ID presence
    if (this.isEditMode) {
      await this.fetchExpenseTypeData(expenseTypeId); // Fetch data for editing if ID exists
    }
  },
};
</script>
