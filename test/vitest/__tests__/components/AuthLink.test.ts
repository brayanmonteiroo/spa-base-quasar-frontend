import { installQuasarPlugin } from "@quasar/quasar-app-extension-testing-unit-vitest";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import AuthLink from "@/components/auth/AuthLink.vue";

installQuasarPlugin();

describe("AuthLink", () => {
  it("renderiza label, ícone e destino", () => {
    const wrapper = mount(AuthLink, {
      props: {
        to: "/forgot-password",
        label: "Esqueci a senha",
        icon: "lock_reset"
      },
      global: {
        stubs: {
          RouterLink: {
            name: "RouterLink",
            props: ["to"],
            template: '<a class="router-link-stub" :href="to"><slot /></a>'
          }
        }
      }
    });

    expect(wrapper.text()).toContain("Esqueci a senha");
    expect(wrapper.find(".router-link-stub").attributes("href")).toBe(
      "/forgot-password"
    );
    expect(wrapper.find(".q-icon").exists()).toBe(true);
  });
});
