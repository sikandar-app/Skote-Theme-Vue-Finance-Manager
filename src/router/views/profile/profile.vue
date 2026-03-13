<template>
  <Layout>
    <PageHeader :title="title" :items="[{ text: 'Dashboard', href: '/' }, { text: title , active: true }]" />
    <b-card class="mb-4">
      <b-card-body>
        <!-- Update Email Form -->
        <h4>Update Profile</h4>
        <b-form @submit.prevent="updateProfile">
          <b-form-group label="Name" label-for="name" :state="!errors.name">
            <b-form-input
              id="name"
              type="text"
              v-model="profileForm.name"
              :state="errors.name ? false : null"
            ></b-form-input>
            <b-form-invalid-feedback v-if="errors.name">
              {{ errors.name[0] }}
            </b-form-invalid-feedback>
          </b-form-group>
          <b-form-group label="New Email" label-for="new-email" :state="!errors.email">
            <b-form-input
              id="new-email"
              type="email"
              v-model="profileForm.email"
              :state="errors.email ? false : null"
            ></b-form-input>
            <b-form-invalid-feedback v-if="errors.email">
              {{ errors.email[0] }}
            </b-form-invalid-feedback>
          </b-form-group>
          <b-form-group label="Username" label-for="username" :state="!errors.username">
            <b-form-input id="username" v-model="profileForm.username" :state="errors.username ? false : null" />
            <b-form-invalid-feedback v-if="errors.username">{{ errors.username[0] }}</b-form-invalid-feedback>
          </b-form-group>

          <b-form-group label="Profile Picture" label-for="thumbnail">
            <input id="thumbnail" type="file" @change="handleThumbnailUpload" />
            <img v-if="profileForm.thumbnail_url" :src="$filePath+profileForm.thumbnail_url" alt="Thumbnail" class="img-thumbnail" style="width: 100px; margin-top: 10px;" />
          </b-form-group>

          <b-button type="submit" variant="primary">Update Profile</b-button>
        </b-form>

        <hr>

        <!-- Update Password Form -->
        <h4>Update Password</h4>
        <b-form @submit.prevent="updatePassword">
          <b-form-group label="Current Password" label-for="current-password" :state="!errors.current_password">
            <b-form-input
              id="current-password"
              type="password"
              v-model="passwordForm.current_password"
              :state="errors.current_password ? false : null"
            ></b-form-input>
            <b-form-invalid-feedback v-if="errors.current_password">
              {{ errors.current_password[0] }}
            </b-form-invalid-feedback>
          </b-form-group>

          <b-form-group label="New Password" label-for="new-password" :state="!errors.new_password">
            <b-form-input
              id="new-password"
              type="password"
              v-model="passwordForm.new_password"
              :state="errors.new_password ? false : null"
            ></b-form-input>
            <b-form-invalid-feedback v-if="errors.new_password">
              {{ errors.new_password[0] }}
            </b-form-invalid-feedback>
          </b-form-group>

          <b-form-group label="Confirm New Password" label-for="confirm-password" :state="!errors.new_password_confirmation">
            <b-form-input
              id="confirm-password"
              type="password"
              v-model="passwordForm.new_password_confirmation"
              :state="errors.new_password_confirmation ? false : null"
            ></b-form-input>
            <b-form-invalid-feedback v-if="errors.new_password_confirmation">
              {{ errors.new_password_confirmation[0] }}
            </b-form-invalid-feedback>
          </b-form-group>

          <b-button type="submit" variant="primary">Update Password</b-button>
        </b-form>
      </b-card-body>
    </b-card>
  </Layout>
</template>

<script>
import Layout from "@/router/layouts/main.vue";
import appConfig from "@/app.config";
import PageHeader from "@/components/page-header";
import { authComputed } from "@/state/helpers";

export default {
  page: {
    title: "User Profile",
    meta: [
      {
        name: "description",
        content: appConfig.description,
      },
    ],
  },
  components: {
    Layout,
    PageHeader,
  },
  watch: {
    user(val) {
      this.profileForm.name  = val?.name ?? null;
      this.profileForm.email  = val?.email ?? null;
      this.profileForm.username  = val?.username ?? null;
      this.profileForm.thumbnail_url  = val?.thumbnail ?? null;
    }  
  },
  data() {
    return {
      title: "Profile",
      profileForm: {
        name: '',
        username: '',
        email: '',
        thumbnail: null, // To store the file object
        thumbnail_url: '',
      },
      passwordForm: {
        current_password: '',
        new_password: '',
        new_password_confirmation: ''
      },
      errors: {}, // To hold any form validation errors
    };
  },
  computed: {
    ...authComputed,
  },
  mounted(){
    this.profileForm.name  = this.user?.name ?? null;
    this.profileForm.email  = this.user?.email ?? null;
    this.profileForm.username  = this.user?.username ?? null;
    this.profileForm.thumbnail_url  = this.user?.thumbnail ?? null;
  },
  methods: {
    async updateProfile() {
      const formData = new FormData();
      formData.append('username', this.profileForm.username); // Append username
      formData.append('email', this.profileForm.email); // Append email
      formData.append('name', this.profileForm.name); // Append email

      if (this.profileForm.thumbnail) {
        formData.append('thumbnail', this.profileForm.thumbnail); // Append file if present
      }

      try {
        const response = await this.$http.post('/user/update-profile', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        let user = response?.data?.user; // Update Vuex store with user data
        this.$store.dispatch('authApi/updateUser', { user });
      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors || {}; // Handle validation errors
        } else {
          console.log('Error', 'Failed to update profile', 'error');
        }
      }
    },
    // 
    handleThumbnailUpload(event) {
      this.profileForm.thumbnail = event.target.files[0]; // Store the selected file
    },

    // Method to handle password update
    async updatePassword() {
      this.errors = {}; // Reset errors before each submission
      try {
        await this.$http.post('/user/update-password', this.passwordForm);
        this.passwordForm = {
          current_password: '',
          new_password: '',
          new_password_confirmation: ''
        };
      } catch (error) {
        if (error.response && error.response.status === 422) {
          // Display validation errors
          this.errors = error.response.data.errors || {};
        }
      }
    }
  }
};
</script>

<style scoped>
.user-profile {
  max-width: 600px;
  margin: 0 auto;
}

.profile-info p {
  font-size: 16px;
  margin-bottom: 10px;
}

b-form-invalid-feedback {
  color: red;
}
</style>
