<!-- Barre de navigation dans une liste.
Le model est un reactive avec:
- idx : l'index courant de l'item dans la liste (commence à 0)
- nb : le nombre total d'items dans la liste
- listMode: true si en mode liste, sinon en détail sur le courant
- disable
Emit: 'navigate', n' quand navigation vers,
 1:next 2: previous, 3:first, 4:last, 5:set "liste", 6: set "detail"
-->
<template>
<div v-if="nav" :class="'row justify-between items-center ' + sty() + (nav.disable ? ' disabled' : '')"
  style="width:200px">
  <btn-cond v-if="!nav.listMode" icon="list_alt" flat 
    :disable="ui.editingInCourse" :color="ui.editingInCourse ? 'warning' : 'none'"
    @ok="navx(5)"/>
  <btn-cond v-else icon="description" flat color="none"
    :disable="!nav.nb || ui.editingInCourse" 
    @ok="navx(6)"/>
  <btn-cond icon="first_page" flat @ok="navx(3)" color="none"
    :disable="nav.idx <= 0 || ui.editingInCourse"/>
  <btn-cond icon="chevron_left" flat color="none"
    @ok="navx(2)"
    :disable="nav.idx <= 0 || ui.editingInCourse"/>
  <div class="q-mx-sm text-center" style="width:40px">
    {{ nav.nb ? (nav.idx + 1) + ' / ' + nav.nb : '-'}}
  </div>
  <btn-cond icon="chevron_right" flat @ok="navx(1)" color="none"
    :disable="nav.idx >= (nav.nb - 1) || ui.editingInCourse"/>
  <btn-cond icon="last_page" class="q-ml-sm" flat @ok="navx(4)" color="none"
    :disable="nav.idx >= (nav.nb - 1) || ui.editingInCourse"/>
</div>
</template>

<script setup lang="ts" vapor>
import { computed } from 'vue'
import { sty } from '../src-fw/util'
import stores from '../starter/allstores'
import { type NavBar } from '../stores/ui-store'
import BtnCond from '../components-fw/BtnCond.vue'

const nav = defineModel<NavBar>()

const ui = stores.ui

const clr = computed(() => ui.editingInCourse ? 'warning' : 'none' )

const nav5 = async () => {
  if (await ui.mayClose2() && nav.value) {
    nav.value.listMode = true
    emit('navigate', 5)
  }
}

const nav6 = () => {
  if (nav.value) {
    nav.value.listMode = false
    emit('navigate', 6)
  }
}

const navx= async (n: number) => {
  if (await ui.mayClose2())
    emit('navigate', n)
}

const emit = defineEmits(['navigate'])

</script>

<style lang="scss" scoped>
@import '../css/app.scss';
</style>
