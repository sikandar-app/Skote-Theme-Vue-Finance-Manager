<template>
  <div class="row">
    <div class="col-12">
      <div class="page-title-box d-flex align-items-center justify-content-between">
        <!-- Page Title -->
        <h4 class="mb-0 font-size-18">{{ formattedTitle }}</h4>
        
        <!-- Breadcrumb -->
        <div class="page-title-right">
          <nav aria-label="breadcrumb" class="m-0">
            <ol class="breadcrumb">
              <!-- Expenses Link (using Vue Router for smooth navigation) -->
              <li v-for="(item, index) in items" :key="index" class="breadcrumb-item" :class="{ 'active': item.active }">
                <router-link v-if="!item.active" :to="item.href">{{ item.text }}</router-link>
                <span v-else>{{ item.text }}</span>
              </li>
            </ol>
          </nav>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    title: {
      type: String,
      required: true
    },
    items: {
      type: Array,
      required: true
    }
  },
  computed: {
    formattedTitle() {
      return this.title
        .toLowerCase() // Convert everything to lowercase
        .split(" ") // Split into words
        .map(word => word.charAt(0).toUpperCase() + word.slice(1)) // Capitalize first letter
        .join(" "); // Join back into a sentence
    }
  }
};
</script>