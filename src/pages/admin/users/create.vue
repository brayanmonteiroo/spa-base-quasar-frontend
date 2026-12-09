<script setup lang="ts">
definePage({
  name: "admin-users-create",
  meta: {
    permission: "users.create",
    breadcrumb: { label: "Novo", parent: "admin-users" }
  }
});

import { onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Notify } from "quasar";
import { RoleName } from "@/constants/role-names";
import { createUser } from "@/services/users";
import { fetchRoles } from "@/services/roles";
import { getApiErrorMessage } from "@/utils/api-error";
import { emailRule, requiredRule } from "@/utils/validation";

interface RoleOption {
  label: string;
  value: string;
}

const router = useRouter();
const isSubmitting = ref(false);
const isRolesLoading = ref(false);
const roleOptions = ref<RoleOption[]>([]);
const showPassword = ref(false);
const showPasswordConfirmation = ref(false);

const form = reactive({
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  roles: [RoleName.Usuario] as string[]
});

onMounted(async () => {
  isRolesLoading.value = true;

  try {
    const response = await fetchRoles({ page: 1, per_page: 100 });
    roleOptions.value = response.data.map(role => ({
      label: role.label,
      value: role.name
    }));
  } catch (error) {
    Notify.create({
      type: "negative",
      message: getApiErrorMessage(error, "Não foi possível carregar os perfis.")
    });
  } finally {
    isRolesLoading.value = false;
  }
});

async function onSubmit(): Promise<void> {
  isSubmitting.value = true;

  try {
    await createUser({ ...form });
    Notify.create({ type: "positive", message: "Usuário criado." });
    await router.push({ name: "admin-users" });
  } catch (error) {
    Notify.create({
      type: "negative",
      message: getApiErrorMessage(error, "Não foi possível criar o usuário.")
    });
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <q-page padding>
    <div class="text-h5 q-mb-md">Novo usuário</div>

    <q-card flat bordered class="full-width form-card">
      <q-card-section>
        <q-form class="q-gutter-y-md" novalidate @submit.prevent="onSubmit">
          <div class="row q-col-gutter-md">
            <div class="col-12 col-md-6">
              <q-input
                v-model="form.name"
                label="Nome"
                outlined
                dense
                :rules="[requiredRule('Informe o nome')]"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model="form.email"
                type="email"
                label="E-mail"
                outlined
                dense
                :rules="[emailRule()]"
              />
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                label="Senha"
                outlined
                dense
                autocomplete="new-password"
                :rules="[
                  val => (val && val.length >= 8) || 'Mínimo de 8 caracteres'
                ]"
              >
                <template #append>
                  <q-icon
                    :name="showPassword ? 'visibility_off' : 'visibility'"
                    class="cursor-pointer"
                    @click="showPassword = !showPassword"
                  />
                </template>
              </q-input>
            </div>
            <div class="col-12 col-md-6">
              <q-input
                v-model="form.password_confirmation"
                :type="showPasswordConfirmation ? 'text' : 'password'"
                label="Confirmar senha"
                outlined
                dense
                autocomplete="new-password"
                :rules="[
                  val => val === form.password || 'As senhas não coincidem'
                ]"
              >
                <template #append>
                  <q-icon
                    :name="
                      showPasswordConfirmation ? 'visibility_off' : 'visibility'
                    "
                    class="cursor-pointer"
                    @click="
                      showPasswordConfirmation = !showPasswordConfirmation
                    "
                  />
                </template>
              </q-input>
            </div>
            <div class="col-12 col-md-6">
              <q-select
                v-model="form.roles"
                label="Perfis"
                outlined
                dense
                multiple
                emit-value
                map-options
                use-chips
                :options="roleOptions"
                :loading="isRolesLoading"
                :rules="[
                  val =>
                    (Array.isArray(val) && val.length > 0) ||
                    'Selecione ao menos um perfil'
                ]"
              />
            </div>
          </div>

          <div class="row q-col-gutter-sm">
            <div class="col-12 col-sm-auto">
              <q-btn
                class="full-width"
                type="submit"
                color="primary"
                label="Criar"
                :loading="isSubmitting"
                unelevated
              />
            </div>
            <div class="col-12 col-sm-auto">
              <q-btn
                class="full-width"
                flat
                label="Cancelar"
                :to="{ name: 'admin-users' }"
              />
            </div>
          </div>
        </q-form>
      </q-card-section>
    </q-card>
  </q-page>
</template>
