import React from 'react'
import { Button, Stack } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import PageHeader from '../../../components/PageHeader'
import ConfirmDialog from '../../../components/ConfirmDialog'
import { useToast } from '../../../components/ToastProvider'
import { listCategories } from '../../../api/categoriesApi'
import { createProduct, deleteProduct, listProducts, updateProduct } from '../../../api/productsApi'
import { deactivateProductImage, getProductImages, uploadProductImages } from '../../../api/imagesApi'
import ProductDetailView from '../components/ProductDetailView'
import ProductEditView from '../components/ProductEditView'
import ProductImageLightbox from '../components/ProductImageLightbox'
import ProductListTable from '../components/ProductListTable'
import { getApiErrorMessage } from '../utils/productHelpers'
import { hasMeaningfulRichText, sanitizeRichTextHtml } from '../utils/richTextUtils'

const DEFAULT_FORM = {
  categoryId: '',
  title: '',
  summary: '',
  description: '',
  sku: '',
  stock: 0,
  isActive: true,
  price: 0
}

function normalizeDescriptionForPayload(value) {
  const sanitized = sanitizeRichTextHtml(value || '')
  if (!hasMeaningfulRichText(sanitized)) return null
  return sanitized
}

function getFirstImagePath(imagesJson) {
  if (!imagesJson || typeof imagesJson !== 'string') return null

  try {
    const parsed = JSON.parse(imagesJson)
    if (!Array.isArray(parsed)) return null

    const first = parsed.find((item) => typeof item === 'string' && item.trim())
    return first || null
  } catch {
    return null
  }
}

export default function ProductsPage() {
  const queryClient = useQueryClient()
  const { showToast } = useToast()

  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const categoriesQ = useQuery({ queryKey: ['categories'], queryFn: listCategories })

  const [editor, setEditor] = React.useState({ open: false, mode: 'create', row: null })
  const [detail, setDetail] = React.useState({ open: false, row: null })
  const [detailGalleryIndex, setDetailGalleryIndex] = React.useState(0)
  const [confirmDelete, setConfirmDelete] = React.useState({ open: false, row: null })
  const [form, setForm] = React.useState(DEFAULT_FORM)
  const [uploadFiles, setUploadFiles] = React.useState([])
  const [mainImageFile, setMainImageFile] = React.useState(null)
  const [viewImageOpen, setViewImageOpen] = React.useState(false)
  const editorMainImageInputRef = React.useRef(null)
  const editorSubImagesInputRef = React.useRef(null)

  const categories = categoriesQ.data || []
  const categoryById = React.useMemo(() => {
    const map = new Map()
    categories.forEach((category) => map.set(category.id, category))
    return map
  }, [categories])

  const rows = React.useMemo(
    () =>
      (productsQ.data || []).map((row, index) => ({
        ...row,
        no: index + 1,
        thumbnailPreview: getFirstImagePath(row.images)
      })),
    [productsQ.data]
  )

  const detailImagesQ = useQuery({
    queryKey: ['product-images', detail.row?.id],
    queryFn: () => getProductImages(detail.row.id),
    enabled: detail.open && !!detail.row?.id
  })

  const detailGalleryImages = React.useMemo(() => {
    const images = detailImagesQ.data || []
    const mainImage = images.find((image) => image.isMain) || null
    const orderedImages = mainImage
      ? [mainImage, ...images.filter((image) => image.id !== mainImage.id)]
      : images

    if (orderedImages.length > 0) return orderedImages

    const fallbackImagePath = getFirstImagePath(detail.row?.images)
    if (fallbackImagePath) {
      return [{ id: `fallback-${detail.row.id}`, imagePath: fallbackImagePath, isMain: true }]
    }

    return []
  }, [detailImagesQ.data, detail.row?.id, detail.row?.images])

  React.useEffect(() => {
    if (!detail.open) {
      setDetailGalleryIndex(0)
      setViewImageOpen(false)
      return
    }

    if (detailGalleryImages.length === 0) {
      setDetailGalleryIndex(0)
      return
    }

    setDetailGalleryIndex((current) => Math.min(current, detailGalleryImages.length - 1))
  }, [detail.open, detailGalleryImages.length])

  const editorProductImagesQ = useQuery({
    queryKey: ['product-images', editor.row?.id],
    queryFn: () => getProductImages(editor.row.id),
    enabled: editor.open && editor.mode === 'edit' && !!editor.row?.id
  })

  const editorSubImages = React.useMemo(() => {
    if (editor.mode === 'edit') {
      return (editorProductImagesQ.data || [])
        .filter((image) => !image.isMain)
        .map((image) => ({ id: image.id, imagePath: image.imagePath }))
    }

    return uploadFiles.map((file, index) => ({
      id: `file-${index}`,
      file,
      imagePath: URL.createObjectURL(file)
    }))
  }, [editor.mode, editorProductImagesQ.data, uploadFiles])

  React.useEffect(() => {
    if (editor.mode !== 'create' || editorSubImages.length === 0) return
    const blobUrls = editorSubImages.filter((image) => image.imagePath?.startsWith('blob:')).map((image) => image.imagePath)
    return () => blobUrls.forEach((url) => URL.revokeObjectURL(url))
  }, [editor.mode, editorSubImages])

  const editorMainImage = React.useMemo(() => {
    const images = editorProductImagesQ.data || []
    return images.find((image) => image.isMain) || null
  }, [editorProductImagesQ.data])

  const editorMainImageSrc =
    editor.mode === 'edit'
      ? (editorMainImage?.imagePath ?? null)
      : mainImageFile
        ? URL.createObjectURL(mainImageFile)
        : null

  React.useEffect(() => {
    if (mainImageFile && editorMainImageSrc?.startsWith('blob:')) {
      return () => URL.revokeObjectURL(editorMainImageSrc)
    }
  }, [mainImageFile, editorMainImageSrc])

  const uploadEditorMainImageM = useMutation({
    mutationFn: async ({ file, previousMainImageId }) => {
      const [uploadedImage] = await uploadProductImages(editor.row.id, [file], { isMain: true })

      if (previousMainImageId && uploadedImage?.id !== previousMainImageId) {
        await deactivateProductImage(previousMainImageId)
      }

      return uploadedImage
    },
    onSuccess: async () => {
      showToast('Main image updated.', 'success')
      await queryClient.invalidateQueries({ queryKey: ['product-images', editor.row?.id] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (error) => showToast(getApiErrorMessage(error, 'Failed to upload image.'), 'error')
  })

  const uploadEditorSubImagesM = useMutation({
    mutationFn: async (files) => uploadProductImages(editor.row.id, files, { isMain: false }),
    onSuccess: async () => {
      showToast('Sub images uploaded.', 'success')
      await queryClient.invalidateQueries({ queryKey: ['product-images', editor.row?.id] })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (error) => showToast(getApiErrorMessage(error, 'Failed to upload images.'), 'error')
  })

  const createM = useMutation({
    mutationFn: async () => {
      const payload = {
        categoryId: form.categoryId === '' ? null : Number(form.categoryId),
        title: form.title.trim(),
        summary: form.summary.trim() || null,
        description: normalizeDescriptionForPayload(form.description),
        sku: form.sku.trim() || null,
        stock: Number(form.stock) || 0,
        isActive: Boolean(form.isActive),
        price: Number(form.price) || 0,
        images: '[]'
      }

      const created = await createProduct(payload)
      const createdId = created?.id
      if (createdId) {
        if (mainImageFile) {
          await uploadProductImages(createdId, [mainImageFile], { isMain: true })
        }
        if (uploadFiles.length > 0) {
          await uploadProductImages(createdId, uploadFiles, { isMain: false })
        }
      }

      return created
    },
    onSuccess: async () => {
      showToast('Product created.', 'success')
      setEditor({ open: false, mode: 'create', row: null })
      setForm(DEFAULT_FORM)
      setUploadFiles([])
      setMainImageFile(null)
      await queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (error) => showToast(getApiErrorMessage(error, 'Create failed.'), 'error')
  })

  const updateM = useMutation({
    mutationFn: async () => {
      const id = editor.row.id
      const payload = {
        categoryId: form.categoryId === '' ? null : Number(form.categoryId),
        title: form.title.trim() || null,
        summary: form.summary.trim() || null,
        description: normalizeDescriptionForPayload(form.description),
        sku: form.sku.trim() || null,
        stock: Number(form.stock) || 0,
        isActive: Boolean(form.isActive),
        price: Number(form.price) || 0
      }

      const updated = await updateProduct(id, payload)
      if (uploadFiles.length > 0) {
        await uploadProductImages(id, uploadFiles, { isMain: false })
      }

      return updated
    },
    onSuccess: async () => {
      showToast('Product updated.', 'success')
      const editedProductId = editor.row?.id
      setEditor({ open: false, mode: 'create', row: null })
      setUploadFiles([])
      setMainImageFile(null)
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      if (editedProductId) {
        await queryClient.invalidateQueries({ queryKey: ['product-images', editedProductId] })
      }
    },
    onError: (error) => showToast(getApiErrorMessage(error, 'Update failed.'), 'error')
  })

  const deleteM = useMutation({
    mutationFn: async (row) => deleteProduct(row.id),
    onSuccess: async () => {
      showToast('Product deleted.', 'success')
      setConfirmDelete({ open: false, row: null })
      await queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (error) => showToast(getApiErrorMessage(error, 'Delete failed.'), 'error')
  })

  const deactivateImageM = useMutation({
    mutationFn: async (imageId) => deactivateProductImage(imageId),
    onSuccess: async () => {
      showToast('Image removed.', 'success')
      const productId = detail.row?.id ?? editor.row?.id
      if (productId) {
        await queryClient.invalidateQueries({ queryKey: ['product-images', productId] })
        await queryClient.invalidateQueries({ queryKey: ['products'] })
      }
    },
    onError: (error) => showToast(getApiErrorMessage(error, 'Failed to remove image.'), 'error')
  })

  const handleEditorMainImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (editor.mode === 'edit' && editor.row?.id) {
      uploadEditorMainImageM.mutate({
        file,
        previousMainImageId: editorMainImage?.id ?? null
      })
    } else {
      setMainImageFile(file)
    }

    event.target.value = ''
  }

  const openCreate = () => {
    setDetail({ open: false, row: null })
    setForm(DEFAULT_FORM)
    setUploadFiles([])
    setMainImageFile(null)
    setEditor({ open: true, mode: 'create', row: null })
  }

  const openEdit = (row) => {
    setForm({
      categoryId: row.categoryId ?? '',
      title: row.title ?? '',
      summary: row.summary ?? '',
      description: row.description ?? '',
      sku: row.sku ?? '',
      stock: row.stock ?? 0,
      isActive: Boolean(row.isActive),
      price: row.price ?? 0
    })
    setUploadFiles([])
    setMainImageFile(null)
    setEditor({ open: true, mode: 'edit', row })
  }

  const openDetail = (row) => {
    setEditor({ open: false, mode: 'create', row: null })
    setDetailGalleryIndex(0)
    setDetail({ open: true, row })
  }

  const isSaving = createM.isPending || updateM.isPending
  const isViewingDetail = detail.open && !!detail.row
  const isEditingInline = editor.open

  return (
    <Stack spacing={2.5}>
      {isViewingDetail ? (
        <ProductDetailView
          row={detail.row}
          categoryName={(detail.row.categoryId ? categoryById.get(detail.row.categoryId)?.name : '') || '-'}
          detailGalleryImages={detailGalleryImages}
          detailGalleryIndex={detailGalleryIndex}
          setDetailGalleryIndex={setDetailGalleryIndex}
          onBack={() => setDetail({ open: false, row: null })}
          onEdit={() => {
            const currentRow = detail.row
            setDetail({ open: false, row: null })
            if (currentRow) openEdit(currentRow)
          }}
          onOpenImage={() => setViewImageOpen(true)}
        />
      ) : isEditingInline ? (
        <ProductEditView
          form={form}
          setForm={setForm}
          categories={categories}
          editorMainImageSrc={editorMainImageSrc}
          editorMainImageInputRef={editorMainImageInputRef}
          editorSubImagesInputRef={editorSubImagesInputRef}
          editorSubImages={editorSubImages}
          handleEditorMainImageChange={handleEditorMainImageChange}
          uploadEditorMainImagePending={uploadEditorMainImageM.isPending}
          uploadEditorSubImages={(files) => {
            if (editor.mode === 'edit') {
              uploadEditorSubImagesM.mutate(files)
              return
            }
            setUploadFiles((current) => [...current, ...files])
          }}
          deactivateImage={(id) => {
            if (editor.mode === 'edit') {
              if (typeof id === 'number') deactivateImageM.mutate(id)
              return
            }

            const index = editorSubImages.findIndex((item) => item.id === id)
            if (index >= 0) {
              setUploadFiles((current) => current.filter((_, currentIndex) => currentIndex !== index))
            }
          }}
          deactivateImagePending={deactivateImageM.isPending}
          onBack={() => setEditor({ open: false, mode: 'create', row: null })}
          onSave={() => {
            if (editor.mode === 'edit') {
              updateM.mutate()
              return
            }
            createM.mutate()
          }}
          isSaving={isSaving}
          saveLabel={editor.mode === 'edit' ? 'Save' : 'Create product'}
        />
      ) : (
        <>
          <PageHeader
            title="Products"
            subtitle="Manage catalog items, images, price, and inventory."
            actions={
              <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
                New product
              </Button>
            }
          />

          <ProductListTable
            rows={rows}
            loading={productsQ.isLoading}
            categoryById={categoryById}
            onOpenDetail={openDetail}
            onOpenEdit={openEdit}
            onDelete={(row) => setConfirmDelete({ open: true, row })}
          />
        </>
      )}

      <ProductImageLightbox
        open={viewImageOpen}
        onClose={() => setViewImageOpen(false)}
        images={detailGalleryImages}
        currentIndex={detailGalleryIndex}
        setCurrentIndex={setDetailGalleryIndex}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Delete product?"
        description={`This will permanently delete ${confirmDelete.row?.title || 'this product'}.`}
        onClose={() => setConfirmDelete({ open: false, row: null })}
        onConfirm={() => deleteM.mutate(confirmDelete.row)}
        confirmText="Delete"
      />
    </Stack>
  )
}
