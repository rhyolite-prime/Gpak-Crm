<template>
  <div class="max-w-7xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-gray-200 min-h-screen">

    <!-- Page Header -->
    <div class="flex justify-between items-center mb-8 pb-4 border-b">
      <div>
        <h2 class="text-2xl font-bold text-gray-900">Edit Production Request</h2>
        <p v-if="requestNumber" class="mt-1 text-sm text-gray-600">Request #{{ requestNumber }}</p>
      </div>
      <div class="flex items-center gap-3">
        <NuxtLink to="/production-requests" class="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 flex items-center gap-2">Back to List</NuxtLink>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="bg-white rounded-lg border border-gray-200 flex items-center justify-center p-16">
      <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      <span class="ml-4 text-gray-500">Loading production request details…</span>
    </div>

    <!-- Form -->
    <div v-else>
      <form @submit.prevent="saveRequest" ref="formRef">

        <!-- ───────────────────── BASIC INFO ───────────────────── -->
        <section class="mb-8">
          <h3 class="text-sm font-bold uppercase tracking-wider text-gray-700 border-b-2 border-red-600 pb-2 mb-6 inline-block bg-white">Basic Info</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div class="flex flex-col gap-1">
              <label for="customer" class="text-sm font-semibold text-gray-700">Business Name <span class="text-red-500">*</span></label>
              <input id="customer" v-model="form.customer" type="text" :class="['w-full border rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white', v$.customer.$error ? 'border-red-500 bg-red-50' : 'border-gray-300']" placeholder="e.g. Esther Adjei" />
              <span v-if="v$.customer.$error" class="text-xs text-red-500">Business Name is required</span>
            </div>

            <div class="flex flex-col gap-1">
              <label for="contactName" class="text-sm font-semibold text-gray-700">Contact Name <span class="text-red-500">*</span></label>
              <input id="contactName" v-model="form.contactName" type="text" :class="['w-full border rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white', v$.contactName.$error ? 'border-red-500 bg-red-50' : 'border-gray-300']" />
              <span v-if="v$.contactName.$error" class="text-xs text-red-500">Contact Name is required</span>
            </div>

            <div class="flex flex-col gap-1">
              <label for="phoneNo" class="text-sm font-semibold text-gray-700">Tel <span class="text-red-500">*</span></label>
              <input id="phoneNo" v-model="form.phoneNo" type="tel" :class="['w-full border rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white', v$.phoneNo.$error ? 'border-red-500 bg-red-50' : 'border-gray-300']" />
              <span v-if="v$.phoneNo.$error" class="text-xs text-red-500">Telephone number is required</span>
            </div>

            <div class="flex flex-col gap-1">
              <label for="emailAddress" class="text-sm font-semibold text-gray-700">Email Address <span class="text-red-500">*</span></label>
              <input id="emailAddress" v-model="form.emailAddress" type="email" :class="['w-full border rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white', v$.emailAddress.$error ? 'border-red-500 bg-red-50' : 'border-gray-300']" />
              <span v-if="v$.emailAddress.$error" class="text-xs text-red-500">Valid email is required</span>
            </div>

            <div class="flex flex-col gap-1">
              <label for="location" class="text-sm font-semibold text-gray-700">Location</label>
              <input id="location" v-model="form.location" type="text" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white" />
            </div>

            <div class="flex flex-col gap-1">
              <label for="requestCategory" class="text-sm font-semibold text-gray-700">Request Category <span class="text-red-500">*</span></label>
              <select id="requestCategory" v-model="form.requestCategory" :class="['w-full border rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white', v$.requestCategory.$error ? 'border-red-500 bg-red-50' : 'border-gray-300']" @change="onServiceCategoryChange">
                <option value="">Select a category</option>
                <option value="labels">Labels</option>
              <option value="bookwork">Bookwork</option>
              <option value="packaging">Packaging</option>
              </select>
              <span v-if="v$.requestCategory.$error" class="text-xs text-red-500">Service Category is required</span>
            </div>

          </div>
        </section>

        <hr class="border-t border-gray-200 mb-8" />

        <!-- ───────────────────── JOB DETAILS ───────────────────── -->
        <section class="mb-8">
          <h3 class="text-sm font-bold uppercase tracking-wider text-gray-700 border-b-2 border-red-600 pb-2 mb-6 inline-block bg-white">Request Details</h3>

          <div class="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">

            <!-- Row: Job Name & Pages -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Job Name(s)</label>
                <input v-model="form.jobName" type="text" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white" placeholder="e.g. Copy books" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Pages</label>
                <input v-model="form.pages" type="number" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white" min="1" />
              </div>
            </div>

            <!-- Row: Quantity & No. of Jobs -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Quantity</label>
                <input v-model="form.quantity" type="number" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white" min="1" />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">No. of Jobs</label>
                <input v-model="form.noOfJobs" type="number" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white" min="1" />
              </div>
            </div>

            <!-- Row: Paper Cover & Paper Cover Variant -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Paper Cover</label>
                <select
                  v-model="form.paperCoverRawMaterialId"
                  class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white"
                  @change="updatePaperCover(($event.target as HTMLSelectElement).value)"
                >
                  <option value="">Select Paper Cover</option>
                  <option v-for="m in rawMaterialsList" :key="m.id" :value="m.id">{{ m.name }}</option>
                </select>
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Paper Cover Variant</label>
                <select
                  v-model="form.paperCoverVariant"
                  class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white disabled:bg-gray-100 disabled:text-gray-500"
                  
                >
                  <option value="">Select Variant</option>
                  <option v-for="variant in paperCoverVariants" :key="variant.name" :value="variant.name">
                    {{ variant.name }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Row: Paper Inside & Paper Inside Variant -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Paper Inside</label>
                <select
                  v-model="form.paperInsideRawMaterialId"
                  class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white"
                  @change="updatePaperInside(($event.target as HTMLSelectElement).value)"
                >
                  <option value="">Select Paper Inside</option>
                  <option v-for="m in rawMaterialsList" :key="m.id" :value="m.id">{{ m.name }}</option>
                </select>
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Paper Inside Variant</label>
                <select
                  v-model="form.paperInsideVariant"
                  class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white disabled:bg-gray-100 disabled:text-gray-500"
                 
                >
                  <option value="">Select Variant</option>
                  <option v-for="variant in paperInsideVariants" :key="variant.name" :value="variant.name">
                    {{ variant.name }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Row: Colours Text & Colours Cover -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">No. of Colours Text</label>
                <select v-model="form.noOfColoursText" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white">
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </select>
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">No. of Colours Cover</label>
                <select v-model="form.noOfColoursCover" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white">
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </select>
              </div>
            </div>

            <!-- Row: Size -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <div class="flex flex-col gap-1">
                <label class="text-sm font-semibold text-gray-700">Size</label>
                <select v-model="form.size" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white">
                  <option value="">Select a size</option>
                  <option>A2 - 420 x 594mm</option>
                  <option>A3 - 297 x 420mm</option>
                  <option>A4 - 210 x 297mm</option>
                  <option>A5 - 148 x 210mm</option>
                  <option>Quarto - 180 x 240mm</option>
                  <option value="custom">Custom size</option>
                </select>
              </div>
              <div class="flex flex-col gap-1" v-if="form.size === 'custom'">
                <label for="customSize" class="text-sm font-semibold text-gray-700">Custom Size <span class="text-red-500">*</span></label>
                <input id="customSize" v-model="form.customSize" type="text" :class="['w-full border rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white', (!form.customSize && isSubmitting) ? 'border-red-500 bg-red-50' : 'border-gray-300']" placeholder="e.g. 100 x 200mm" />
                <span v-if="!form.customSize && isSubmitting" class="text-xs text-red-500">Custom size is required</span>
              </div>
            </div>

            <FinishingOptions :model="form" :name-prefix="'edit'" :binding-options="bindingOptions" :add-options="addOptions" :laminate-options="laminateOptions" :vanish-options="vanishOptions" :spot-options="spotOptions" @surface-change="clearOtherFinishingOptions($event)" />

            <!-- Other Instructions -->
            <div class="flex flex-col gap-1 mt-6">
              <label class="text-sm font-semibold text-gray-700">Other Instructions</label>
              <textarea v-model="form.adminRemarks" rows="3" class="w-full border border-gray-300 rounded p-2 focus:ring-red-500 focus:border-red-500 bg-white"></textarea>
            </div>

          </div>
          <!-- END job-card -->
        </section>

        <!-- ───────────────────── ATTACHMENTS ───────────────────── -->
        <section v-if="attachmentList.length" class="mb-8">
          <h3 class="text-sm font-bold uppercase tracking-wider text-gray-700 border-b-2 border-red-600 pb-2 mb-6 inline-block bg-white">
            Attachments ({{ attachmentList.length }})
          </h3>

          <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <button
              v-for="(url, index) in attachmentList"
              :key="index"
              type="button"
              class="group relative flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3 hover:border-red-400 hover:bg-red-50 transition-colors text-left focus:outline-none focus:ring-2 focus:ring-red-500"
              @click="openViewer(url)"
            >
              <!-- Image thumbnail -->
              <div v-if="isImage(url)" class="w-full aspect-square overflow-hidden rounded bg-white border border-gray-100">
                <img :src="url" :alt="fileName(url)" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" loading="lazy" />
              </div>

              <!-- PDF icon -->
              <div v-else-if="isPdf(url)" class="w-full aspect-square flex items-center justify-center rounded bg-red-50 border border-red-100">
                <svg class="w-10 h-10 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z"/>
                  <path d="M8.5 14.5h1c.55 0 1-.45 1-1s-.45-1-1-1h-1.5v4h.5v-2zm1-1.5c.28 0 .5.22.5.5s-.22.5-.5.5h-.5v-1h.5zM12 12.5h-1v4h1c.83 0 1.5-.67 1.5-1.5v-1c0-.83-.67-1.5-1.5-1.5zm1 2.5c0 .55-.45 1-1 1h-.5v-3h.5c.55 0 1 .45 1 1v1zM15 12.5v1h1.5v1H15v2h-.5v-4h2v.5H15z"/>
                </svg>
              </div>

              <!-- Generic file icon -->
              <div v-else class="w-full aspect-square flex items-center justify-center rounded bg-gray-100 border border-gray-200">
                <svg class="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>

              <!-- File name -->
              <span class="text-xs text-gray-600 text-center leading-tight line-clamp-2 w-full">{{ fileName(url) }}</span>

              <!-- Hover overlay -->
              <span class="absolute inset-0 flex items-center justify-center rounded-lg bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none">
                <svg class="w-6 h-6 text-white opacity-0 group-hover:opacity-100 drop-shadow transition-opacity" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.641 0-8.573-3.007-9.964-7.178z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </span>
            </button>
          </div>
        </section>

        <!-- Actions -->
        <div class="flex justify-end gap-4 pt-8 pb-4 border-t border-gray-200 mt-8 print:hidden">
          <NuxtLink to="/production-requests" class="px-6 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 flex items-center gap-2">Cancel</NuxtLink>
          <button type="submit" :disabled="isSubmitting" class="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center gap-2">
            <span
              v-if="isSubmitting"
              class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
            ></span>
            {{ isSubmitting ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>

      </form>
    </div>

  </div>

  <!-- ───────────────────── ATTACHMENT VIEWER MODAL ───────────────────── -->
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="viewerOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        @click.self="closeViewer"
        @keydown.esc="closeViewer"
        tabindex="-1"
      >
        <div class="relative flex flex-col bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden">

          <!-- Modal header -->
          <div class="flex items-center justify-between px-5 py-3 border-b border-gray-200 shrink-0">
            <div class="flex items-center gap-3 min-w-0">
              <!-- PDF badge -->
              <span v-if="isPdf(viewerUrl)" class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700 shrink-0">
                <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 1.5L18.5 9H13V3.5z"/></svg>
                PDF
              </span>
              <!-- Image badge -->
              <span v-else-if="isImage(viewerUrl)" class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-blue-100 text-blue-700 shrink-0">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 21h18M3 3h18"/></svg>
                Image
              </span>
              <!-- Generic badge -->
              <span v-else class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-600 shrink-0">File</span>

              <span class="text-sm font-medium text-gray-800 truncate" :title="fileName(viewerUrl)">{{ fileName(viewerUrl) }}</span>
            </div>

            <div class="flex items-center gap-2 shrink-0 ml-4">
              <!-- Download link -->
              <a
                :href="viewerUrl"
                target="_blank"
                rel="noopener noreferrer"
                download
                class="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition-colors"
                title="Download file"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                </svg>
                Download
              </a>
              <!-- Close button -->
              <button
                type="button"
                class="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors"
                @click="closeViewer"
                title="Close"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Modal body -->
          <div class="flex-1 overflow-auto bg-gray-50 flex items-center justify-center min-h-0">

            <!-- Image viewer -->
            <img
              v-if="isImage(viewerUrl)"
              :src="viewerUrl"
              :alt="fileName(viewerUrl)"
              class="max-w-full max-h-full object-contain p-4"
            />

            <!-- PDF viewer -->
            <iframe
              v-else-if="isPdf(viewerUrl)"
              :src="viewerUrl"
              class="w-full h-full border-0"
              style="min-height: 70vh;"
              :title="fileName(viewerUrl)"
            />

            <!-- Unsupported / generic fallback -->
            <div v-else class="flex flex-col items-center justify-center gap-4 p-12 text-gray-500">
              <svg class="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
              <p class="text-sm font-medium">Preview not available for this file type.</p>
              <a
                :href="viewerUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
              >
                Open file in new tab
              </a>
            </div>

          </div>

          <!-- Thumbnail strip (shown when multiple attachments) -->
          <div v-if="attachmentList.length > 1" class="shrink-0 border-t border-gray-200 bg-white px-4 py-3 flex gap-3 overflow-x-auto">
            <button
              v-for="(url, index) in attachmentList"
              :key="index"
              type="button"
              class="shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
              :class="url === viewerUrl ? 'border-red-500' : 'border-gray-200 hover:border-gray-400'"
              @click="openViewer(url)"
            >
              <img v-if="isImage(url)" :src="url" :alt="fileName(url)" class="w-full h-full object-cover" loading="lazy" />
              <div v-else class="w-full h-full flex items-center justify-center bg-gray-100">
                <svg class="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 00-2 2h12a2 2 0 002-2V8l-6-6z"/>
                </svg>
              </div>
            </button>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>

</template>

<script setup lang="ts">
import { bindingOptions, addOptions, laminateOptions, vanishOptions, spotOptions } from '~/utils/productionFinishingOptions';
import FinishingOptions from '~/components/ui/FinishingOptions.vue';
import { serializeFinishingOptions, parseSurfaceFinish } from '~/utils/finishingOptions';
 
import { useRoute, useRouter, useNuxtApp } from '#app';
import { useVuelidate } from '@vuelidate/core';
import { required, email } from '@vuelidate/validators';
import type { RawMaterial, EstimateType, RawMaterialVariant } from '~/models';
 

const { $toast } = useNuxtApp();
const router = useRouter();
const route = useRoute();

// ── State ─────────────────────────────────────────────────────────────────────
const formRef = ref<HTMLFormElement | null>(null);
const isLoading = ref(true);
const isSubmitting = ref(false);
const requestNumber = ref('');
const rawMaterialsList = ref<RawMaterial[]>([]);
const estimateTypeList = ref<EstimateType[]>([]);

// ── Attachment viewer ─────────────────────────────────────────────────────────
const attachmentList = ref<string[]>([]);
const viewerOpen = ref(false);
const viewerUrl = ref('');

const fileExtension = (url: string) =>
  (url.split('?')[0].split('.').pop() ?? '').toLowerCase();

const isImage = (url: string) =>
  ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(fileExtension(url));

const isPdf = (url: string) => fileExtension(url) === 'pdf';

const fileName = (url: string) => decodeURIComponent(url.split('/').pop()?.split('?')[0] ?? url);

const openViewer = (url: string) => {
  viewerUrl.value = url;
  viewerOpen.value = true;
};

const closeViewer = () => {
  viewerOpen.value = false;
  viewerUrl.value = '';
};

// ── Form state ────────────────────────────────────────────────────────────────
const form = reactive({
  id: '',
  requestCategory: '',
  customer: '',
  contactName: '',
  phoneNo: '',
  emailAddress: '',
  location: '',
  jobName: '',
  noOfJobs: null as number | null,
  quantity: null as number | null,
  pages: null as number | null,
  size: '',
  customSize: '',
  // Paper Cover
  paperCover: '',
  paperCoverRawMaterialId: '',
  paperCoverVariant: '',
  // Paper Inside
  paperInside: '',
  paperInsideRawMaterialId: '',
  paperInsideVariant: '',
  // Colours
  noOfColoursText: null as number | null,
  noOfColoursCover: null as number | null,
  // Finishing
  binding: '',
  bindingCustom: '',
  addons: [] as string[],
  addonsCustom: '',
  laminate: '',
  laminateCustom: '',
  vanish: '',
  vanishCustom: '',
  spot: '',
  spotCustom: '',
  windowPatching: '',
  windowPatchingCustom: '',
  // Other
  adminRemarks: '',
});

// ── Validation Rules ──────────────────────────────────────────────────────────
const rules = {
  customer: { required },
  contactName: { required },
  phoneNo: { required },
  emailAddress: { required, email },
  requestCategory: { required }
};

const v$ = useVuelidate(rules, form);

// ── Validation Helpers ────────────────────────────────────────────────────────
const focusFirstInvalidField = () => {
  if (v$.value.$invalid) {
    const errorFields = ['customer', 'contactName', 'phoneNo', 'emailAddress', 'requestCategory'];
    for (const field of errorFields) {
      if (v$.value[field]?.$invalid) {
        const input = document.getElementById(field);
        if (input) {
          input.scrollIntoView({ behavior: 'smooth', block: 'center' });
          input.focus();
          
          input.style.transition = 'background-color 0.3s ease';
          input.style.backgroundColor = '#fef2f2';
          setTimeout(() => {
            input.style.backgroundColor = '';
          }, 2000);
          return;
        }
      }
    }
  }

  if (form.size === 'custom' && !form.customSize) {
    const input = document.getElementById('customSize');
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus();
      
      input.style.transition = 'background-color 0.3s ease';
      input.style.backgroundColor = '#fef2f2';
      setTimeout(() => {
        input.style.backgroundColor = '';
      }, 2000);
      return;
    }
  }
};


// ── Variant computed lists ────────────────────────────────────────────────────
const paperCoverVariants = computed<RawMaterialVariant[]>(() => {
  const mat = rawMaterialsList.value.find(m => m.id === form.paperCoverRawMaterialId);
  return mat?.variants ?? [];
});

const paperInsideVariants = computed<RawMaterialVariant[]>(() => {
  const mat = rawMaterialsList.value.find(m => m.id === form.paperInsideRawMaterialId);
  return mat?.variants ?? [];
});


// ── Raw material selection handlers ──────────────────────────────────────────
const updatePaperCover = (selectedId: string) => {
  const mat = rawMaterialsList.value.find(m => m.id === selectedId);
  form.paperCover = mat?.name ?? '';
  form.paperCoverRawMaterialId = selectedId;
  form.paperCoverVariant = ''; // reset variant when material changes
};

const updatePaperInside = (selectedId: string) => {
  const mat = rawMaterialsList.value.find(m => m.id === selectedId);
  form.paperInside = mat?.name ?? '';
  form.paperInsideRawMaterialId = selectedId;
  form.paperInsideVariant = ''; // reset variant when material changes
};

// ── Finishing governance ──────────────────────────────────────────────────────
const clearOtherFinishingOptions = (selectedCategory: string) => {
  const hasValue = (v: any) => v && v !== '';
  if (!hasValue((form as any)[selectedCategory])) return;
  if (selectedCategory !== 'laminate' && form.laminate) { form.laminate = ''; form.laminateCustom = ''; }
  if (selectedCategory !== 'vanish' && form.vanish) { form.vanish = ''; form.vanishCustom = ''; }
  if (selectedCategory !== 'spot' && form.spot) { form.spot = ''; form.spotCustom = ''; }
  if (selectedCategory !== 'windowPatching' && form.windowPatching) { form.windowPatching = ''; form.windowPatchingCustom = ''; }
};


// ── Load existing request ─────────────────────────────────────────────────────
const loadRequestDetails = async () => {
  const id = route.params.id as string;
  if (!id) {
    $toast.error('No production request ID provided.');
    router.push('/production-requests');
    return;
  }

  isLoading.value = true;
  try {
    const details = await getProductionRequestDetails({ id }) as any;
    if (!details) {
      $toast.error('Production request not found.');
      router.push('/production-requests');
      return;
    }

    form.id = details.id;
    requestNumber.value = details.requestNumber || '';
    form.requestCategory = details.requestCategory || '';
    attachmentList.value = Array.isArray(details.attachmentList) ? details.attachmentList : [];
    form.customer = details.customerName || '';
    form.contactName = details.contactName || '';
    form.phoneNo = details.customerPhoneNumber || details.phoneNo || '';
    form.emailAddress = details.email || details.customerEmail || '';
    form.location = details.location || '';
    form.jobName = details.jobName || '';
    form.noOfJobs = details.noOfJobs ?? null;
    form.quantity = details.quantity ?? null;
    form.pages = details.pages ?? null;
    form.size = details.size || '';
    form.customSize = '';
    // Paper Cover
    form.paperCover = details.paperCover || '';
    form.paperCoverRawMaterialId = details.paperCoverRawMaterialId || '';
    form.paperCoverVariant = details.paperCoverVariant || '';
    // Paper Inside
    form.paperInside = details.paperInside || '';
    form.paperInsideRawMaterialId = details.paperInsideRawMaterialId || '';
    form.paperInsideVariant = details.paperInsideVariant || '';
    // Colours
    form.noOfColoursText = details.noOfColoursText ?? null;
    form.noOfColoursCover = details.noOfColoursCover ?? null;
    // Finishing
    // The API stores custom selections as their text, rather than as "custom".
    // Restore the matching option so existing values remain visible and editable.
    const restoreChoice = (value: string, custom: string, options: { id: string }[]) => {
      if (!value) return { value: '', custom: custom || '' };
      if (value === 'custom') return { value, custom: custom || '' };
      return options.some(option => option.id === value)
        ? { value, custom: '' }
        : { value: 'custom', custom: value };
    };
    const finishing = details.finishingOptions ?? details.FinishingOptions;
    const surface = finishing ? parseSurfaceFinish(finishing.SurfaceFinish ?? finishing.surfaceFinish ?? '') : null;
    const surfaceValue = (field: string, legacy: string) => finishing ? (surface?.field === field ? surface.value : '') : legacy;
    const binding = restoreChoice(finishing ? (finishing.Binding ?? finishing.binding ?? '') : details.binding, details.bindingCustom, bindingOptions);
    form.binding = binding.value;
    form.bindingCustom = binding.custom;
    const addons = finishing ? (finishing.AdditionalOptions ?? finishing.additionalOptions) : details.addons;
    form.addons = Array.isArray(addons) ? [...addons] : [];
    form.addonsCustom = details.addonsCustom || '';
    const customAddon = form.addons.find(addon => addon !== 'custom' && !addOptions.some(option => option.id === addon));
    if (customAddon) {
      form.addons = form.addons.map(addon => addon === customAddon ? 'custom' : addon);
      form.addonsCustom = customAddon;
    }
    const laminate = restoreChoice(surfaceValue('laminate', details.laminate), details.laminateCustom, laminateOptions);
    form.laminate = laminate.value; form.laminateCustom = laminate.custom;
    const vanish = restoreChoice(surfaceValue('vanish', details.vanish)?.replace(/-vanish$/, '-varnish'), details.vanishCustom, vanishOptions);
    form.vanish = vanish.value; form.vanishCustom = vanish.custom;
    const spot = restoreChoice(surfaceValue('spot', details.spot), details.spotCustom, spotOptions);
    form.spot = spot.value; form.spotCustom = spot.custom;
    const windowPatching = restoreChoice(surfaceValue('windowPatching', details.windowPatching), details.windowPatchingCustom, [{ id: 'window-patching' }]);
    form.windowPatching = windowPatching.value; form.windowPatchingCustom = windowPatching.custom;
    form.adminRemarks = details.adminRemarks || '';
  } catch (error) {
    console.error('Error loading production request:', error);
    $toast.error('Failed to load production request details.');
    router.push('/production-requests');
  } finally {
    isLoading.value = false;
  }
};

// ── Save request ──────────────────────────────────────────────────────────────
const saveRequest = async () => {
  v$.value.$touch();
  isSubmitting.value = true;
  
  const hasCustomSizeError = form.size === 'custom' && !form.customSize;

  if (v$.value.$invalid || hasCustomSizeError) {
    focusFirstInvalidField();
    $toast.error('Please correct the highlighted errors.');
    isSubmitting.value = false;
    return;
  }

  const payload = {
    id: form.id,
    requestCategory: form.requestCategory,
    customerName: form.customer,
    contactName: form.contactName,
    phoneNo: form.phoneNo,
    email: form.emailAddress,
    location: form.location,
    jobName: form.jobName,
    noOfJobs: form.noOfJobs || 0,
    quantity: form.quantity || 0,
    pages: form.pages || 0,
    size: form.size === 'custom' ? form.customSize : form.size,
    paperCover: form.paperCover,
    paperCoverVariant: form.paperCoverVariant,
    paperCoverRawMaterialId: form.paperCoverRawMaterialId,
    paperInside: form.paperInside,
    paperInsideVariant: form.paperInsideVariant,
    paperInsideRawMaterialId: form.paperInsideRawMaterialId,
    noOfColoursText: form.noOfColoursText || 0,
    noOfColoursCover: form.noOfColoursCover || 0,
    finishingOptions: serializeFinishingOptions(form),
    adminRemarks: form.adminRemarks || '',
  };

  try {
    const success = await updateProductionRequest(payload);
    if (success) {
      $toast.success('Production Request updated successfully!');
      router.push('/production-requests');
    } else {
      $toast.error('Failed to update request.');
    }
  } catch (error) {
    console.error(error);
    $toast.error('An error occurred while updating the request.');
  } finally {
    isSubmitting.value = false;
  }
};

// ── Data loading ──────────────────────────────────────────────────────────────
const loadData = async () => {
  try {
    const [matResult, catResult] = await Promise.all([
      getRawMaterials({ pageNo: 1, pageSize: 200 }),
      getEstimateTypes({ pageNo: 1, pageSize: 100 }),
    ]);
    rawMaterialsList.value = matResult.data;
    estimateTypeList.value = catResult.data;
  } catch (err) {
    $toast.error('Failed to load form data.');
  }
};

onMounted(async () => {
  await loadData();
  await loadRequestDetails();
});

definePageMeta({
  layout: 'default',
  middleware: 'auth',
});
</script>
