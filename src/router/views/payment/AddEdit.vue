<template>
  <Layout>
    <PageHeader 
      :title="title" 
      :items="[{ text: 'Payments', href: '/payments' }, { text: title, active: true }]" 
    />
    <b-card class="mb-4">
      <b-card-body>
        <b-form @submit.prevent="submitPayment">
          <!-- Date and Amount -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Payment Date" label-for="payment-date">
                <b-form-input
                  id="payment-date"
                  v-model="payment.date"
                  type="date"
                  required
                  placeholder="Enter payment date"
                ></b-form-input>
                <small v-if="errors.date" class="text-danger">{{ errors.date[0] }}</small>
              </b-form-group>
            </b-col>
            <b-col cols="12" md="6">
              <b-form-group label="Amount" label-for="amount">
                <b-form-input
                  id="amount"
                  v-model="payment.amount"
                  type="number"
                  required
                  placeholder="Enter amount"
                ></b-form-input>
                <small v-if="errors.amount" class="text-danger">{{ errors.amount[0] }}</small>
              </b-form-group>
            </b-col>
          </b-row>

          <!-- Source Type and Account -->
          <b-row>
            <b-col cols="12" md="6">
              <b-form-group label="Payment Type" label-for="payment-type">
                <b-form-select
                  id="payment-type"
                  v-model="payment.payment_type"
                  :options="paymentTypeOptions"
                  required
                  placeholder="Select payment type"
                ></b-form-select>
                <small v-if="errors.payment_type" class="text-danger">{{ errors.payment_type[0] }}</small>
              </b-form-group>
            </b-col>
            <b-col cols="12" md="6">
              <b-form-group label="Account" label-for="account">
                <b-form-select
                  id="account"
                  v-model="payment.account_id"
                  :options="accountOptions"
                  required
                  placeholder="Select account"
                ></b-form-select>
                <small v-if="errors.account_id" class="text-danger">{{ errors.account_id[0] }}</small>
              </b-form-group>
            </b-col>
          </b-row>

          <!-- Status -->
          <b-row>
            <b-col cols="12" md="6" v-if="isEditMode && $hasPermission(['payments-all', 'payments-approval'])">
              <b-form-group label="Status" label-for="status">
                <b-form-select
                  v-model="payment.status_id"
                  :options="statusOptions"
                  required
                  placeholder="Select status"
                ></b-form-select>
                <small v-if="errors.status_id" class="text-danger">{{ errors.status_id[0] }}</small>
              </b-form-group>
            </b-col>
            <b-col cols="12" md="6">
              <b-form-group label="Screenshot (Optional)" label-for="screenshot">
                <input
                  type="file"
                  id="screenshot"
                  @change="onFileChange"
                  class="form-control"
                />
                <small v-if="errors.screenshot" class="text-danger">{{ errors.screenshot[0] }}</small>
              </b-form-group>
            </b-col>
          </b-row>

          <!-- Notes and Screenshot (Optional Fields) -->
          <b-row>
            <b-col cols="12" md="12">
              <b-form-group label="Notes (Optional)" label-for="notes">
                <b-form-textarea
                  id="notes"
                  v-model="payment.notes"
                  placeholder="Enter notes"
                  rows="3"
                ></b-form-textarea>
                <small v-if="errors.notes" class="text-danger">{{ errors.notes[0] }}</small>
              </b-form-group>
            </b-col>
          </b-row>

          <!-- Submit Button -->
          <div class="button-group">
            <b-button type="submit" variant="primary">{{ isEditMode ? 'Update' : 'Submit' }}</b-button>
            <b-button @click="cancel" variant="secondary">Cancel</b-button>
          </div>
        </b-form>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import PageHeader from "@/components/page-header";
import { BCard, BForm, BFormGroup, BFormInput, BFormSelect, BButton, BFormTextarea } from 'bootstrap-vue-next';
import { authComputed } from "@/state/helpers";

export default {
  components: {
    Layout,
    PageHeader,
    BCard,
    BForm,
    BFormGroup,
    BFormInput,
    BFormSelect,
    BButton,
    BFormTextarea,
  },
  data() {
    return {
      payment: {
        date: new Date().toISOString().substr(0, 10),
        amount:null,
        payment_type: null,
        account_id: null,
        status_id: null,
        screenshot: null,
        notes: '',
      },
      upload_screenshot:null,
      paymentTypeOptions : [],
      accountOptions: [],
      statusOptions: [],
      errors: {}, // Holds validation errors
      isEditMode: false,
    };
  },
  computed:{
    ...authComputed,
    title() {
      return this.isEditMode ? 'Edit Payment' : 'Add Payment';
    },
  },
  methods: {
    async fetchPaymentData(id) {
      try {
        const response = await this.$http.get(`/payments/${id}`);
        this.payment = response.data.data;
      } catch (error) {
        console.error("Error fetching expense data:", error);
      }
    },
    onFileChange(event) {
      this.upload_screenshot = event.target.files[0];
    },
    async fetchPaymentTypes() {
      try {
        const response = await this.$http.get('/payment-types');
        this.paymentTypeOptions = response.data.data.map(type => ({
          value: type.name,
          text: type.name,
        }));
      } catch (error) {
        console.error("Error fetching payment types:", error);
      }
    },
    async fetchAccounts() {
      try {
        const response = await this.$http.get('/accounts');
        this.accountOptions = response.data.data.map(account => ({
          value: account.id,
          text: account.name,
        }));
      } catch (error) {
        console.error("Error fetching accounts:", error);
      }
    },
    async fetchStatuses() {
      try {
        const response = await this.$http.get('/statuses');
        this.statusOptions = response.data.data.map(status => ({
          value: status.id,
          text: status.name,
        }));
      } catch (error) {
        console.error("Error fetching statuses:", error);
      }
    },
    async submitPayment() {
      const formData = new FormData();
      formData.append('date', this.payment.date);
      formData.append('amount', this.payment.amount);
      formData.append('payment_type', this.payment.payment_type);
      formData.append('account_id', this.payment.account_id);
      formData.append('status_id', this.payment.status_id);
      formData.append('notes', this.payment.notes);
      
      if (this.upload_screenshot) {
        formData.append('screenshot', this.upload_screenshot);
      }

      if (this.payment.id) {
        formData.append('_method', 'PUT');
      }

      try {
        
        const response = this.isEditMode
          ? await this.$http.post(`/payments/${this.payment.id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
          : await this.$http.post('/payments', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        console.log("Payment submitted successfully:", response.data);
        this.$router.push({ name: 'Payments' });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors; // Handle validation errors
        } else {
          console.error("Error submitting payment:", error);
        }
      }
    },
    cancel() {
      this.$router.push({ name: 'Payments' });
    }
  },
  async mounted() {
    this.fetchPaymentTypes();
    this.fetchAccounts();
    this.fetchStatuses();
    const paymentId = this.$route.params.id; // Get the expense id from the route
    this.isEditMode = !!paymentId; // Set edit mode based on id presence
    if (this.isEditMode) {
      await this.fetchPaymentData(paymentId); // Fetch data for editing if id exists
    }
  },
};
</script>
