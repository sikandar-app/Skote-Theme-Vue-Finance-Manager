<script>
import { MetisMenu } from 'metismenujs';
import { menuItems } from "./menu"; // Import your menu items

export default {
  data() {
    return {
      menuItems: menuItems, // The imported menu structure
      menuData: null, // Placeholder for additional data if needed
    };
  },
  mounted: function () {
    console.log('menuItems', this.menuItems);

    // Initialize MetisMenu for sidebar
    if (document.getElementById("side-menu")) new MetisMenu("#side-menu");

    const links = document.getElementsByClassName("side-nav-link-ref");
    let matchingMenuItem = null;

    const currentPath = window.location.pathname;

    // Loop through links and check if current path matches or starts with the menu item
    for (let i = 0; i < links.length; i++) {
      const linkPath = links[i]["pathname"];

      // Check for exact match or if the current path starts with the linkPath
      if (currentPath === linkPath || currentPath.startsWith(linkPath)) {
        matchingMenuItem = links[i];
        break;
      }
    }

    if (matchingMenuItem) {
      matchingMenuItem.classList.add("active");
      let parent = matchingMenuItem.parentElement;

      // Expand all parent menus recursively up to the root
      while (parent && parent.id !== "side-menu") {
        parent.classList.add("mm-active");
        parent = parent.parentElement.closest("ul");
        if (parent) {
          parent.classList.add("mm-show");
        }
      }
    }
  },
  methods: {
    /**
     * Returns true or false if a given menu item has child items
     * @param item menuItem
     */
    hasItems(item) {
      return item.subItems !== undefined && item.subItems.length > 0;
    },

    /**
     * Toggles the visibility of submenu items
     * @param event
     */
    toggleMenu(event) {
      event.currentTarget.nextElementSibling.classList.toggle("mm-show");
    },
  },
};
</script>

<template>
  <!-- ========== Left Sidebar Start ========== -->
  <div id="sidebar-menu">
    <!-- Left Menu Start -->
    <ul id="side-menu" class="metismenu list-unstyled">
      <template v-for="item in menuItems">
        <!-- Display menu title if the item is a title and user has permission -->
        <li class="menu-title" v-if="item.isTitle && item.hasPermission" :key="item.id">
          {{ $t(item.label) }}
        </li>

        <!-- Display regular menu items -->
        <li v-if="!item.isTitle && !item.isLayout && item.hasPermission" :key="item.id">
          <!-- Parent item with sub-items (dropdown) -->
          <a v-if="hasItems(item)" href="#" class="is-parent"
            :class="{ 'has-arrow': !item.badge, 'has-dropdown': item.badge }" @click="toggleMenu">
            <i :class="`bx ${item.icon}`" v-if="item.icon"></i>
            <span>{{ $t(item.label) }}</span>
            <span :class="`badge rounded-pill bg-${item.badge.variant} float-end`" v-if="item.badge">
              {{ $t(item.badge.text) }}
            </span>
          </a>

          <!-- Simple menu item without sub-items -->
          <router-link 
            :to="item.link" 
            v-if="!hasItems(item) && item.hasPermission" 
            class="side-nav-link-ref"
            active-class="active">
            <i :class="`bx ${item.icon}`" v-if="item.icon"></i>
            <span>{{ $t(item.label) }}</span>
            <span :class="`badge rounded-pill bg-${item.badge.variant} float-end`" v-if="item.badge">
              {{ $t(item.badge.text) }}
            </span>
          </router-link>

          <!-- Submenu for items with sub-items -->
          <ul v-if="hasItems(item)" class="sub-menu" aria-expanded="false">
            <li v-for="(subitem, index) of item.subItems" :key="index">
              <template v-if="subitem.hasPermission">
                <!-- Sub-item without further sub-items -->
                <router-link :to="subitem.link" v-if="!hasItems(subitem)" class="side-nav-link-ref">
                  <span>{{ $t(subitem.label) }}</span>
                  <span :class="`badge rounded-pill bg-${subitem.badge.variant} float-end`" v-if="subitem.badge">
                    {{ $t(subitem.badge.text) }}
                  </span>
                </router-link>

                <!-- Sub-item with further sub-items -->
                <a v-if="hasItems(subitem)" class="side-nav-link-a-ref has-arrow" href="#" @click="toggleMenu">
                  {{ $t(subitem.label) }}
                </a>
                <ul v-if="hasItems(subitem)" class="sub-menu mm-collapse" aria-expanded="false">
                  <li v-for="(subSubitem, index) of subitem.subItems" :key="index">
                    <router-link :to="subSubitem.link" class="side-nav-link-ref">
                      {{ $t(subSubitem.label) }}
                    </router-link>
                  </li>
                </ul>
              </template>
            </li>
          </ul>
        </li>
      </template>
    </ul>
  </div>
</template>

<!-- Sidebar CSS styles can be applied via the existing global styles in your project -->
