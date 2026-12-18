<template>
  <div class="max-w-8xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-gray-200 min-h-screen">
    <!-- Header Controls -->
    <div class="flex justify-between items-center mb-8 pb-4 border-b">
      <div class="flex items-center gap-4">
        <button @click="$router.back()" class="text-gray-500 hover:text-gray-700 flex items-center gap-2">
          <ArrowLeft class="w-4 h-4" /> Back to Estimates
        </button>
        <h1 class="text-2xl font-bold text-gray-900">Create Quotation</h1>
      </div>
      <div class="flex items-center gap-3 print:hidden">
        <button v-if="!isPreviewMode" @click="isPreviewMode = true" class="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 flex items-center gap-2">
          <Eye class="w-4 h-4" /> Preview Quotation
        </button>
        <button v-if="isPreviewMode" @click="isPreviewMode = false" class="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 flex items-center gap-2">
          <Edit2 class="w-4 h-4" /> Edit Quotation
        </button>
        <button v-if="isPreviewMode" @click="sendEmail" :disabled="sendingEmail || isSubmitting" class="px-4 py-2 border border-blue-600 text-blue-600 rounded hover:bg-blue-50 disabled:opacity-50 flex items-center gap-2">
          <Send class="w-4 h-4" /> <span v-if="sendingEmail" class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-600"></span> {{ sendingEmail ? 'Processing...' : 'Send via Email' }}
        </button>
        <button v-if="estimate" @click="downloadPDF" :disabled="downloadingPdf || isSubmitting" class="px-4 py-2 border border-red-600 text-red-600 rounded hover:bg-red-50 disabled:opacity-50 flex items-center gap-2">
          <span v-if="downloadingPdf" class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-red-600"></span>
          <Download v-else class="w-4 h-4" />
          {{ downloadingPdf ? 'Generating PDF...' : 'Download PDF' }}
        </button>
        <button v-if="isPreviewMode" @click="submitQuotation" :disabled="isSubmitting" class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center gap-2">
          <span v-if="isSubmitting" class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></span>
          {{ isSubmitting ? 'Creating...' : 'Create Quotation' }}
        </button>
      </div>
    </div>

    <!-- Loader -->
    <div v-if="isLoading" class="flex justify-center items-center h-64">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
    </div>
    
    <!-- Edit Mode -->
    <div v-else-if="!isPreviewMode && estimate" class="space-y-8 print:space-y-4">
      <!-- Quotation Header -->
      <div class="flex justify-between items-start">
        <!-- Left: Date and Quotation No -->
        <div class="space-y-2 pt-6">
          <p class="font-bold text-lg">{{ currentDate }}</p>
          <p class="font-bold text-lg uppercase">QUOTATION No. <span class="text-gray-400 italic font-normal text-base">(Generated on save)</span></p>
          <div class="mt-8 pt-4">
            <p>Dear Sir,</p>
            <p>We thank you for your enquiry and have the pleasure in submitting our quotation as follows:</p>
          </div>
        </div>

        <!-- Right: Logo and Address -->
        <div class="text-right flex flex-col items-end">
          <img src="/img/gpak.jpeg" alt="G-PAK Limited Logo" class="h-16 w-auto mb-2" />
          <div class="text-xs text-gray-600">
            <p class="font-bold uppercase italic">Subsidiary of the Graphic Communications Group Limited</p>
            <p>No. 3 Graphic Road, P.O. Box GP 742, Accra, Ghana</p>
            <p>Tel: +233 302 684 000</p>
            <p>Direct: +233 302 666 052 / +233 302 674 071</p>
            <p>Fax: +233 302 675 364  E-mail: gpak@graphic.com.gh</p>
          </div>
          
          <div class="mt-8 font-bold text-lg uppercase text-right w-full">
            {{ estimate.businessName }}
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="overflow-x-auto border border-gray-400">
        <table class="w-full text-sm text-left">
          <thead class="border-b border-gray-400 font-bold uppercase bg-gray-50">
            <tr>
              <th class="p-3 border-r border-gray-400">DESC.</th>
              <th class="p-3 border-r border-gray-400">Size(MM)</th>
              <th class="p-3 border-r border-gray-400">Paper GSM</th>
              <th class="p-3 border-r border-gray-400">COLOUR</th>
              <th class="p-3 border-r border-gray-400 text-center">QTY</th>
              <th class="p-3 border-r border-gray-400 text-right">UNIT (GHS)</th>
              <template v-if="isSeparateTaxes">
                <th v-if="nhisTaxRate > 0" class="p-3 border-r border-gray-400 text-right">{{ nhisTaxRate }}%<br>NHIS</th>
                <th v-if="getFundTaxRate > 0" class="p-3 border-r border-gray-400 text-right">{{ getFundTaxRate }}%<br>GETFUND</th>
              </template>
              <template v-else-if="nhilTaxRate > 0">
                <th class="p-3 border-r border-gray-400 text-right">{{ nhilTaxRate }}%<br>NHIL/GETFL</th>
              </template>
              <th v-if="vatTaxRate > 0" class="p-3 border-r border-gray-400 text-right">{{ vatTaxRate }}%<br>VAT</th>
              <th class="p-3 text-right">TOTAL (GHS)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in quotationDetails" :key="index" class="border-b border-gray-200 last:border-b-0">
              <td class="p-3 border-r border-gray-400 align-top whitespace-pre-wrap">{{ item.itemName }}</td>
              <td class="p-3 border-r border-gray-400 align-top whitespace-pre-wrap">{{ item.size }}</td>
              <td class="p-3 border-r border-gray-400 align-top whitespace-pre-wrap">{{ item.paperGsm }}</td>
              <td class="p-3 border-r border-gray-400 align-top whitespace-pre-wrap">{{ item.colour }}</td>
              <td class="p-3 border-r border-gray-400 text-center align-top">{{ item.quantity }}</td>
              <td class="p-3 border-r border-gray-400 text-right align-top">{{ formatCurrency(item.unitPrice) }}</td>
              <template v-if="isSeparateTaxes">
                <td v-if="nhisTaxRate > 0" class="p-3 border-r border-gray-400 text-right align-top">
                  {{ _currency(item.nhisTax) }}
                </td>
                <td v-if="getFundTaxRate > 0" class="p-3 border-r border-gray-400 text-right align-top">
                  {{ _currency(item.getFundTax) }}
                </td>
              </template>
              <template v-else-if="nhilTaxRate > 0">
                <td class="p-3 border-r border-gray-400 text-right align-top">
                  {{ _currency(item.getflNhil) }}
                </td>
              </template>
              <td v-if="vatTaxRate > 0" class="p-3 border-r border-gray-400 text-right align-top">
                {{ _currency(item.vatTax) }}
              </td>
              <td class="p-3 text-right align-top font-bold">
                {{ _currency(item.unitPrice) }}
              </td>
            </tr>
            <tr class="font-bold border-t-2 border-gray-400">
               <td class="p-3 border-r border-gray-400 text-right uppercase" :colspan="tableColspan">Total Amount</td>
               <td class="p-3 text-right text-lg">{{ formatCurrency(totalEstimatedCost) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Additional Details Form -->
      <div class="space-y-4 pt-6">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <label class="md:col-span-2 font-bold uppercase text-sm mt-2">SPECIFICATION:</label>
          <div class="md:col-span-10">
            <textarea 
              v-model="form.specification" 
              rows="3" 
              class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500" 
              placeholder="e.g. Print 1/4-colour inside, 4-colour process on cover..."
            ></textarea>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <label class="md:col-span-2 font-bold uppercase text-sm">ORIGINATION:</label>
          <div class="md:col-span-10">
            <input 
              v-model="form.origination" 
              type="text" 
              class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500" 
              placeholder="e.g. Artwork supplied"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <label class="md:col-span-2 font-bold uppercase text-sm">TERMS:</label>
          <div class="md:col-span-10">
            <input 
              v-model="form.terms" 
              type="text" 
              class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500" 
              placeholder="e.g. 60% part payment and the balance on delivery"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <label class="md:col-span-2 font-bold uppercase text-sm">VALIDITY:</label>
          <div class="md:col-span-5">
            <input 
              v-model="form.validUntil" 
              type="datetime-local" 
              class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500" 
            />
          </div>
          <div class="md:col-span-5 flex items-center">
            <span class="mr-2 font-bold uppercase text-sm whitespace-nowrap">DAYS:</span>
            <input 
              :value="validityDays" 
              type="text" 
              readonly
              class="w-full border border-gray-300 rounded p-2 bg-gray-100 cursor-not-allowed" 
              placeholder="Calculated automatically"
            />
          </div>
        </div>

        <!-- Signatory Selectors -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-center mt-4 border-t pt-6">
          <label class="md:col-span-2 font-bold uppercase text-sm">SIGNATORIES:</label>
          <div class="md:col-span-5">
            <select v-model="form.firstSignatoryId" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500">
              <option value="">Select First Signatory...</option>
              <option v-for="sig in signatories" :key="sig.id" :value="sig.id">{{ sig.name }} - {{ sig.designation }}</option>
            </select>
          </div>
          <div class="md:col-span-5">
            <select v-model="form.secondSignatoryId" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500">
              <option value="">Select Second Signatory...</option>
              <option v-for="sig in signatories" :key="sig.id" :value="sig.id">{{ sig.name }} - {{ sig.designation }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex justify-end gap-4 pt-12 border-t mt-12 print:hidden">
        <button 
          @click="$router.back()" 
          class="px-6 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
          Cancel
        </button>
        <button 
          @click="submitQuotation" 
          :disabled="isSubmitting"
          class="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
        >
          <span v-if="isSubmitting" class="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></span>
          {{ isSubmitting ? 'Creating...' : 'Create Quotation' }}
        </button>
      </div>
    </div>

    <!-- Preview Mode -->
    <div v-else-if="isPreviewMode && estimate" class="bg-white mx-auto mt-4 border border-gray-200 shadow-sm print:border-none print:shadow-none" style="width: 210mm; min-height: 297mm; padding: 15mm;" id="quotation-print-area">
      <!-- Header -->
      <div class="flex justify-between items-start mb-8">
        <div>
          <img src="/img/gpak.jpeg" alt="G-PAK Limited" class="h-16 mb-2" /> 
        </div>
        <div class="text-right text-xs">
           <h1 class="text-2xl font-black italic tracking-tighter text-gray-900 mb-1">G-PAK LIMITED<span class="text-gray-600 font-normal text-lg not-italic"></span></h1>
           <p class="font-bold uppercase italic">Subsidiary of the Graphic Communications Group Limited</p>
           <p>No. 3 Graphic Road, P.O. Box GP 742, Accra</p>
           <p>Tel: +233 302 684 000</p>
           <p>Direct: +233 302 666 052 / +233 302 674 071</p>
           <p>Fax: +233 302 675 364  E-mail: gpak@graphic.com.gh</p>
        </div>
      </div>

      <!-- Date and Info -->
      <div class="flex justify-between items-end mb-6 border-b-2 border-black pb-2">
        <div>
            <p class="font-bold text-lg mb-1">{{ currentDate }}</p>
            <p class="font-bold text-lg">QUOTATION No. <span class="text-gray-400 italic font-normal text-base">(Generated on save)</span></p>
        </div>
        <div class="text-right">
             <h2 class="font-bold text-lg uppercase">{{ estimate.businessName }}</h2>
        </div>
      </div>

      <!-- Salutation -->
      <div class="mb-4 text-sm font-medium">
        <p>Dear Sir/Madam,</p>
        <p>We thank you for your enquiry and have the pleasure in submitting our quotation as follows:</p>
      </div>

      <!-- Table -->
      <div class="mb-6">
        <table class="w-full border-collapse border border-black text-xs">
          <thead>
            <tr class="font-bold text-center bg-gray-50">
              <th class="border border-black p-1 w-1/4">DESC.</th>
              <th class="border border-black p-1">Size(MM)</th>
              <th class="border border-black p-1">Paper GSM</th>
              <th class="border border-black p-1">COLOUR</th>
              <th class="border border-black p-1">QTY</th>
              <th class="border border-black p-1">UNIT<br>(GHS)</th>
              <template v-if="isSeparateTaxes">
                <th v-if="nhisTaxRate > 0" class="border border-black p-1">{{ nhisTaxRate }}%<br>NHIS</th>
                <th v-if="getFundTaxRate > 0" class="border border-black p-1">{{ getFundTaxRate }}%<br>GETFUND</th>
              </template>
              <template v-else-if="nhilTaxRate > 0">
                <th class="border border-black p-1">{{ nhilTaxRate }}%<br>NHIL/<br>GETFL</th>
              </template>
              <th v-if="vatTaxRate > 0" class="border border-black p-1">{{ vatTaxRate }}%<br>VAT</th>
              <th class="border border-black p-1">TOTAL<br>(GHS)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in quotationDetails" :key="index" class="text-center align-top min-h-32">
              <td class="border border-black p-2 text-left whitespace-pre-wrap">
                  <span class="font-bold block mb-1">{{ item.itemName }}</span>
              </td>
              <td class="border border-black p-2">{{ item.size }}</td>
              <td class="border border-black p-2">{{ item.paperGsm }}</td>
              <td class="border border-black p-2">{{ item.colour }}</td>
              <td class="border border-black p-2 text-center">{{ item.quantity }}</td>
              <td class="border border-black p-2 text-right">{{ formatCurrency(item.unitPrice) }}</td>
              <template v-if="isSeparateTaxes">
                <td v-if="nhisTaxRate > 0" class="border border-black p-2 text-right">{{ _currency(item.nhisTax) }}</td>
                <td v-if="getFundTaxRate > 0" class="border border-black p-2 text-right">{{ _currency(item.getFundTax) }}</td>
              </template>
              <template v-else-if="nhilTaxRate > 0">
                <td class="border border-black p-2 text-right">{{ _currency(item.getflNhil) }}</td>
              </template>
              <td v-if="vatTaxRate > 0" class="border border-black p-2 text-right">{{ _currency(item.vatTax) }}</td>
              <td class="border border-black p-2 text-right font-bold">{{ _currency(item.unitPrice) }}</td>
            </tr>
            <tr class="font-bold border-t-2 border-black bg-gray-50">
               <td class="border border-black p-2 text-right uppercase" :colspan="tableColspan">Total Amount</td>
               <td class="border border-black p-2 text-right text-sm">{{ formatCurrency(totalEstimatedCost) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Specs and Terms -->
      <div class="text-xs space-y-2 mb-8 font-medium">
        <div class="grid grid-cols-[100px_1fr] gap-2">
            <span class="font-bold uppercase">SPECIFICATION:</span>
            <span class="whitespace-pre-wrap">{{ form.specification }}</span>
        </div>
        <div class="grid grid-cols-[100px_1fr] gap-2">
            <span class="font-bold uppercase">ORIGINATION:</span>
            <span>{{ form.origination }}</span>
        </div>
        <div class="grid grid-cols-[100px_1fr] gap-2">
            <span class="font-bold uppercase">TERMS:</span>
            <span>{{ form.terms }}</span>
        </div>
        <div class="grid grid-cols-[100px_1fr] gap-2">
            <span class="font-bold uppercase">VALIDITY:</span>
            <span>{{ validityDays }}</span>
        </div>
        
        <p class="mt-4 text-justify leading-tight">
            This Quotation is given subject to any revision in price and the availability of materials the Standard Conditions of the Printing Trade and such Conditions shall be deemed to be embodied in any Contract arising out of this Estimate and the acceptance thereof, unless otherwise provided. Quantities stated above are subject to a +/-5% change.
        </p>
        
        <p class="font-bold italic mt-2">Prices quoted include statutory charges. (VAT)</p>

         <div class="mt-4">
            <p class="font-bold decoration-underline uppercase">TRANSFER</p>
            <p><span class="italic font-bold uppercase">BANK:</span> G-Pak Limited</p>
            <p class="pl-10 italic">GCB Bank Limited</p>
            <p class="pl-10 italic">High Street; 1011130028940</p>
            <p><span class="italic font-bold uppercase">MOMO:</span> 0241982631 (G-Pak Limited)</p>
            <p class="font-bold italic mt-2">Kindly indicate your name when making a transfer for easy acknowledgment of receipt.</p>
            <p>We trust we shall be favoured with your esteemed order, which will receive our prompt and careful attention.</p>
         </div>
      </div>

       <!-- Signatories -->
      <div class="mt-12 flex justify-between items-end">
          <div>
              <p class="italic mb-6">Yours faithfully,<br>for G-Pak Limited.</p>
               <div class="h-12 w-48 mb-2 border-b border-black"></div> <!-- Signature Placeholder -->
              <template v-if="firstSignatory">
                <p class="font-bold">{{ firstSignatory.name }}</p>
                <p class="italic font-bold">({{ firstSignatory.designation }})</p>
                <p class="italic font-bold" v-if="firstSignatory.phoneNo">({{ firstSignatory.phoneNo }})</p>
              </template>
          </div>
           <div class="text-center flex flex-col items-center">
              <div class="h-12 w-48 mb-2 border-b border-black"></div> <!-- Signature Placeholder -->
              <template v-if="secondSignatory">
                <p class="font-bold">{{ secondSignatory.name }}</p>
                <p class="italic font-bold">({{ secondSignatory.designation }})</p>
                <p class="italic font-bold" v-if="secondSignatory.phoneNo">({{ secondSignatory.phoneNo }})</p>
              </template>
          </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="flex flex-col items-center justify-center h-64 text-gray-500">
      <p>Estimate details could not be loaded.</p>
      <button @click="$router.back()" class="mt-4 text-red-600 hover:underline">Go Back</button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import { useRoute, useRouter, useNuxtApp, useHead } from '#app';
import { getEstimateDetails } from '~/services/estimates';
import { createQuotation } from '~/services/quotations';
import { getSignatories } from '~/services/signatories';
import { exportElementToPdf } from '~/utils/pdfExport';
import type { Signatory } from '~/models';
import { ArrowLeft, Download, Send, Eye, Edit2 } from 'lucide-vue-next';

useHead({
  title: 'Create Quotation'
})

const { $toast } = useNuxtApp();
const route = useRoute();
const router = useRouter();

const estimateIdsParam = route.query.estimateIds as string;
const estimateIdParam = route.query.estimateId as string;
const estimateIds = estimateIdsParam ? estimateIdsParam.split(',') : (estimateIdParam ? [estimateIdParam] : []);

const isLoading = ref(true);
const isSubmitting = ref(false);
const sendingEmail = ref(false);
const downloadingPdf = ref(false);
const isPreviewMode = ref(false);
const estimates = ref<any[]>([]);
const estimate = computed(() => estimates.value.length > 0 ? estimates.value[0] : null);

const totalEstimatedCost = computed(() => {
  return quotationDetails.value.reduce((sum, item) => sum + item.unitPrice, 0);
});

const totalDiscount = computed(() => {
  return estimates.value.reduce((sum, est) => sum + (est.discount || 0), 0);
});

const form = ref({
  specification: '',
  origination: 'Artwork supplied',
  terms: '60% part payment and the balance on delivery',
  validUntil: '',
  validityInDays: 0,
  firstSignatoryId: '',
  secondSignatoryId: ''
});

const signatories = ref<Signatory[]>([]);
const quotationDetails = ref<any[]>([]);

const firstSignatory = computed(() => {
  return signatories.value.find(s => s.id === form.value.firstSignatoryId);
});

const secondSignatory = computed(() => {
  return signatories.value.find(s => s.id === form.value.secondSignatoryId);
});

const selectedSignatories = computed<Signatory[]>(() => {
  const list: Signatory[] = [];
  if (firstSignatory.value) list.push(firstSignatory.value);
  if (secondSignatory.value) list.push(secondSignatory.value);
  return list;
});

const validityDays = computed(() => {
  if (!form.value.validUntil) return '0 days';
  const now = new Date();
  const validUntilDate = new Date(form.value.validUntil);
  const diffTime = validUntilDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  form.value.validityInDays = diffDays > 0 ? diffDays : 0;
  return diffDays > 0 ? `${diffDays} days` : '0 days';
});

const currentDate = computed(() => {
  const options: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', year: 'numeric' };
  return new Date().toLocaleDateString('en-US', options).toUpperCase();
});

const nhisTaxRate = computed(() => {
  if (!estimate.value?.taxes) return 2.5;
  const tax = estimate.value.taxes.find((t: any) => t.taxName === 'NHIS' || (t.taxName.includes('NHIS') && !t.taxName.includes('GETFUND')));
  return tax ? tax.rate : 2.5;
});

const getFundTaxRate = computed(() => {
  if (!estimate.value?.taxes) return 2.5;
  const tax = estimate.value.taxes.find((t: any) => t.taxName === 'GETFUND' || (t.taxName.includes('GETFUND') && !t.taxName.includes('NHIS')));
  return tax ? tax.rate : 2.5;
});

const nhilTaxRate = computed(() => {
  if (!estimate.value?.taxes) return 0;
  const tax = estimate.value.taxes.find((t: any) => (t.taxName.includes('NHIL') || t.taxName.includes('NHIS')) && t.taxName.includes('GETFUND'));
  return tax ? tax.rate : 0;
});

const isSeparateTaxes = computed(() => {
  if (!estimate.value?.taxes || estimate.value.taxes.length === 0) return true;
  const hasNhis = estimate.value.taxes.some((t: any) => t.taxName === 'NHIS' || (t.taxName.includes('NHIS') && !t.taxName.includes('GETFUND')));
  const hasGetFund = estimate.value.taxes.some((t: any) => t.taxName === 'GETFUND' || (t.taxName.includes('GETFUND') && !t.taxName.includes('NHIS')));
  if (hasNhis || hasGetFund) return true;
  if (nhilTaxRate.value > 0) return false;
  return true;
});

const vatTaxRate = computed(() => {
  if (!estimate.value?.taxes) return 15;
  const tax = estimate.value.taxes.find((t: any) => t.taxName.includes('VAT'));
  return tax ? tax.rate : 15;
});

const tableColspan = computed(() => {
  let count = 6; // DESC, Size, Paper GSM, COLOUR, QTY, UNIT
  if (isSeparateTaxes.value) {
    if (nhisTaxRate.value > 0) count++;
    if (getFundTaxRate.value > 0) count++;
  } else if (nhilTaxRate.value > 0) {
    count++;
  }
  if (vatTaxRate.value > 0) count++;
  return count;
});

const loadSignatories = async () => {
  try {
    const data = await getSignatories({ pageSize: 100, pageNo: 1 });
    if (data && data.data) {
      signatories.value = data.data;
    }
  } catch (error) {
    console.error('Error fetching signatories:', error);
  }
};

const loadEstimate = async () => {
  if (estimateIds.length === 0) {
    isLoading.value = false;
    return;
  }
  
  try {
    isLoading.value = true;
    const results = await Promise.all(estimateIds.map(id => getEstimateDetails(id)));
    const validResults = results.filter(r => r != null);
    
    if (validResults.length === 0) {
      $toast.error('Failed to load estimate details.');
      return;
    }

    const primaryBusiness = validResults[0].businessName;
    const allSameBusiness = validResults.every(r => r.businessName === primaryBusiness);
    if (!allSameBusiness) {
       $toast.error('Selected estimates must belong to the same customer/business.');
       router.back();
       return;
    }
    
    estimates.value = validResults;
    quotationDetails.value = [];
    
    for (const est of validResults) {
      const nhis = est.taxes?.find((tax: any) => tax.taxName === 'NHIS' || (tax.taxName.includes('NHIS') && !tax.taxName.includes('GETFUND')));
      const getfund = est.taxes?.find((tax: any) => tax.taxName === 'GETFUND' || (tax.taxName.includes('GETFUND') && !tax.taxName.includes('NHIS')));
      const combined = est.taxes?.find((tax: any) => (tax.taxName.includes('NHIS') || tax.taxName.includes('NHIL')) && tax.taxName.includes('GETFUND'));
      const vat = est.taxes?.find((tax: any) => tax.taxName.includes('VAT'));

      const nhisAmount = nhis ? nhis.taxAmount : (combined ? combined.taxAmount / 2 : (est.summary?.totalExclVat ? est.summary.totalExclVat * 0.025 : 0));
      const getFundAmount = getfund ? getfund.taxAmount : (combined ? combined.taxAmount / 2 : (est.summary?.totalExclVat ? est.summary.totalExclVat * 0.025 : 0));
      const combinedAmount = combined ? combined.taxAmount : ((nhis?.taxAmount || 0) + (getfund?.taxAmount || 0));
      const vatAmount = vat ? vat.taxAmount : (est.summary?.vatAmount ?? (est.summary?.totalExclVat ? est.summary.totalExclVat * 0.15 : 0));

      // Instead of hardcoding paperInside, we'll try to use sizes/colors from estimate if they still exist or fallback.
      quotationDetails.value.push({ 
        itemName: est.jobName, 
        size: est.size || 'N/A', 
        paperGsm: est.paperInside ? `${est.paperInside}\n${est.paperCover}` : 'N/A', 
        colour: est.noOfColoursText ? `${est.noOfColoursText}/${est.noOfColoursCover}` : 'N/A', 
        quantity: est.pages ? `${est.quantity}/${est.pages} pages` : `${est.quantity}`, 
        unitPrice: est.estimatedCost, 
        nhisTax: nhisAmount,
        getFundTax: getFundAmount,
        getflNhil: combinedAmount, 
        vatTax: vatAmount 
      });
    }
    
  } catch (error) {
    console.error('Error fetching estimate:', error);
    $toast.error('An error occurred while loading the estimate.');
  } finally {
    isLoading.value = false;
  }
};

const formatCurrency = (value: number) => {
  if (value == null) return '0.00';
  return value.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const calculateItemTax = (item: any, rate: number) => {
  const itemSubtotal = item.unitPrice * parseFloat(item.quantity) || item.unitPrice;
  return itemSubtotal * (rate / 100);
};

const calculateItemTotal = (item: any) => {
  const itemSubtotal = item.unitPrice * parseFloat(item.quantity) || item.unitPrice;
  const nhil = calculateItemTax(item, nhilTaxRate.value);
  const vat = calculateItemTax(item, vatTaxRate.value);
  return itemSubtotal + nhil + vat;
};

const submitQuotation = async () => {
  if (!estimate.value) return;
  
  isSubmitting.value = true;
  try {
    const payload = {
      estimationIds: estimateIds,
      quotationNumber: estimate.value.estimateNumber, // we can use the primary one's number
      productionRequestId: estimate.value.productionRequestId,
      specification: form.value.specification,
      origination: form.value.origination,
      terms: form.value.terms,
      validityInDays: form.value.validityInDays,
      validUntil: form.value.validUntil,
      
      signatories: selectedSignatories.value.map(s => ({
        id: s.id,
        name: s.name,
        designation: s.designation,
        phoneNo: s.phoneNo,
        signatureImageUrl: s.signatureImageUrl
      })),

      details: quotationDetails.value,
      taxes: estimate.value.taxes || [],
      
      quotedPrice: totalEstimatedCost.value,
      discount: totalDiscount.value,
      businessName: estimate.value.businessName,
      fullName: estimate.value.fullName,
      email: estimate.value.email,
      phoneNumber: estimate.value.phoneNumber
    };

    const success = await createQuotation(payload);
    
    if (success) {
      $toast.success('Quotation created successfully');
      router.push('/quotations');
      return true;
    } else {
      $toast.error('Failed to create quotation');
      return false;
    }
  } catch (error) {
    console.error('Error creating quotation:', error);
    $toast.error('An error occurred while creating the quotation');
    return false;
  } finally {
    isSubmitting.value = false;
  }
};

const downloadPDF = async () => {
  if (typeof window === 'undefined' || !estimate.value || downloadingPdf.value) return;

  downloadingPdf.value = true;
  const wasPreviewMode = isPreviewMode.value;

  try {
    if (!wasPreviewMode) {
      isPreviewMode.value = true;
      await nextTick();
    }

    const element = document.getElementById('quotation-print-area');
    if (!element) {
      throw new Error('Quotation preview area not found.');
    }

    $toast.info('Generating PDF...');
    const estimateLabel = estimate.value.estimateNumber || 'Preview';
    await exportElementToPdf(element, {
      filename: `Quotation_${estimateLabel}.pdf`,
    });
    $toast.success('Quotation PDF downloaded successfully');
  } catch (error) {
    console.error('Error downloading quotation PDF:', error);
    $toast.error('Failed to download quotation PDF.');
  } finally {
    if (!wasPreviewMode) {
      isPreviewMode.value = false;
    }
    downloadingPdf.value = false;
  }
};

const sendEmail = async () => {
    // A quotation must be created before it can be emailed 
    $toast.info("Please 'Create Quotation' first to send it via email.");
};

onMounted(() => {
  loadEstimate();
  loadSignatories();
});
</script>

<style scoped>
#quotation-print-area {
    font-family: 'Times New Roman', Times, serif;
}
#quotation-print-area tr {
    break-inside: avoid;
    page-break-inside: avoid;
}
@media print {
  @page { margin: 0.5cm; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .max-w-7xl { max-width: 100% !important; margin: 0; border: none; box-shadow: none; padding: 0; }
  .print\:hidden { display: none !important; }
}
</style>