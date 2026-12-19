import { useState, useEffect, useCallback, useRef } from 'react'
import { Upload, Download, Settings, X, Package, Trash2 } from 'lucide-react'
import { useI18n } from '../../i18n/context'

interface ImageItem {
  id: string
  file: File
  fileName: string
  originalSize: number
  compressedSize: number
  previewUrl: string
  compressedUrl: string
  status: 'pending' | 'compressing' | 'done' | 'error'
  errorMsg: string
}

function ImageCompressorTool() {
  const { t } = useI18n()
  const [compressionQuality, setCompressionQuality] = useState(80)
  const [compressError, setCompressError] = useState('')
  const [images, setImages] = useState<ImageItem[]>([])
  const imagesRef = useRef<ImageItem[]>(images)
  imagesRef.current = images
  const [isBatchCompressing, setIsBatchCompressing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const qualityRef = useRef(compressionQuality)

  useEffect(() => {
    qualityRef.current = compressionQuality
  }, [compressionQuality])

  const generateId = () => Math.random().toString(36).substring(2, 9)

  const revokeAllUrls = useCallback((items: ImageItem[]) => {
    items.forEach((item) => {
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
      if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl)
    })
  }, [])

  useEffect(() => {
    return () => {
      revokeAllUrls(imagesRef.current)
    }
  }, [revokeAllUrls])

  const createImageItem = (file: File): ImageItem => ({
    id: generateId(),
    file,
    fileName: file.name,
    originalSize: file.size,
    compressedSize: 0,
    previewUrl: URL.createObjectURL(file),
    compressedUrl: '',
    status: 'pending',
    errorMsg: '',
  })

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    const validFiles = files.filter((file) => file.type.startsWith('image/'))
    if (validFiles.length < files.length) {
      setCompressError(t.imageCompressor.errorFilter)
    } else {
      setCompressError('')
    }

    const newItems = validFiles.map(createImageItem)
    setImages((prev) => [...prev, ...newItems])

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files || [])
    if (files.length === 0) return

    const validFiles = files.filter((file) => file.type.startsWith('image/'))
    if (validFiles.length < files.length) {
      setCompressError(t.imageCompressor.errorFilter)
    } else {
      setCompressError('')
    }

    const newItems = validFiles.map(createImageItem)
    setImages((prev) => [...prev, ...newItems])
  }

  const compressSingleImage = useCallback((item: ImageItem): Promise<ImageItem> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      const currentPreviewUrl = URL.createObjectURL(item.file)
      const currentQuality = qualityRef.current

      img.onload = () => {
        URL.revokeObjectURL(currentPreviewUrl)
        canvas.width = img.width
        canvas.height = img.height
        ctx?.drawImage(img, 0, 0)

        const outputType = item.file.type === 'image/png' ? 'image/jpeg' : item.file.type

        canvas.toBlob((blob) => {
          if (blob) {
            const compressedUrl = URL.createObjectURL(blob)
            resolve({
              ...item,
              compressedSize: blob.size,
              compressedUrl,
              status: 'done',
              errorMsg: '',
            })
          } else {
            resolve({
              ...item,
              status: 'error',
              errorMsg: t.imageCompressor.errorCompress,
            })
          }
        }, outputType, currentQuality / 100)
      }

      img.onerror = () => {
        URL.revokeObjectURL(currentPreviewUrl)
        resolve({
          ...item,
          status: 'error',
          errorMsg: t.imageCompressor.errorLoad,
        })
      }

      img.src = currentPreviewUrl
    })
  }, [t.imageCompressor.errorCompress, t.imageCompressor.errorLoad])

  const compressAllImages = useCallback(async () => {
    const currentImages = images
    const pendingImages = currentImages.filter((img) => img.status === 'pending')
    if (pendingImages.length === 0) return

    setIsBatchCompressing(true)
    setCompressError('')

    for (const item of pendingImages) {
      setImages((prev) => prev.map((img) =>
        img.id === item.id ? { ...img, status: 'compressing' } : img
      ))

      const result = await compressSingleImage(item)

      setImages((prev) => prev.map((img) =>
        img.id === item.id ? result : img
      ))
    }

    setIsBatchCompressing(false)
  }, [images, compressSingleImage])

  const downloadSingleImage = (item: ImageItem) => {
    if (!item.compressedUrl) return
    const extension = item.file.type === 'image/png' ? 'jpg' : item.file.type.split('/')[1] || 'jpg'
    const fileNameWithoutExt = item.fileName.replace(/\.[^/.]+$/, '')
    const downloadFileName = `compressed_${fileNameWithoutExt}.${extension}`

    const link = document.createElement('a')
    link.href = item.compressedUrl
    link.download = downloadFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const downloadAllImages = useCallback(async () => {
    const doneImages = images.filter((img) => img.status === 'done' && img.compressedUrl)
    if (doneImages.length === 0) return

    if (doneImages.length === 1) {
      downloadSingleImage(doneImages[0])
      return
    }

    try {
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()

      for (const item of doneImages) {
        const response = await fetch(item.compressedUrl)
        const blob = await response.blob()
        const extension = item.file.type === 'image/png' ? 'jpg' : item.file.type.split('/')[1] || 'jpg'
        const fileNameWithoutExt = item.fileName.replace(/\.[^/.]+$/, '')
        zip.file(`compressed_${fileNameWithoutExt}.${extension}`, blob)
      }

      const content = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(content)
      const link = document.createElement('a')
      link.href = url
      link.download = 'compressed_images.zip'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (err) {
      setCompressError(t.imageCompressor.errorDownload)
      console.error('Download all error:', err)
    }
  }, [images, t.imageCompressor.errorDownload])

  const removeImage = (id: string) => {
    setImages((prev) => {
      const item = prev.find((img) => img.id === id)
      if (item) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl)
        if (item.compressedUrl) URL.revokeObjectURL(item.compressedUrl)
      }
      return prev.filter((img) => img.id !== id)
    })
  }

  const clearAllImages = () => {
    revokeAllUrls(images)
    setImages([])
    setCompressError('')
  }

  const getCompressionRatio = (original: number, compressed: number) => {
    if (!original || !compressed) return 0
    return Math.round((1 - compressed / original) * 100)
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const totalOriginalSize = images.reduce((sum, img) => sum + img.originalSize, 0)
  const totalCompressedSize = images.reduce((sum, img) => sum + (img.compressedSize || 0), 0)
  const doneCount = images.filter((img) => img.status === 'done').length
  const pendingCount = images.filter((img) => img.status === 'pending').length

  return (
    <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100 animate-fade-in">
      <div className="mb-8">
        <h3 className="text-2xl font-semibold mb-6 flex items-center text-gray-900">
          <Settings className="h-6 w-6 text-gray-600 mr-2" />
          {t.imageCompressor.title}
        </h3>

        {/* Drop Zone */}
        <div
          className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:border-gray-400 transition-colors duration-200"
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-600 mx-auto mb-4">
            <Upload className="h-8 w-8" />
          </div>
          <p className="text-gray-600 mb-4">{t.imageCompressor.dropzone}</p>
          <input
            type="file"
            className="hidden"
            id="image-upload"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            ref={fileInputRef}
          />
          <label htmlFor="image-upload" className="btn-primary cursor-pointer inline-block">
            {t.imageCompressor.uploadBtn}
          </label>
        </div>
        {compressError && <p className="text-red-500 text-sm mt-2">{compressError}</p>}
      </div>

      {/* Image List */}
      {images.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-medium text-gray-900">
              {t.imageCompressor.heading} {t.imageCompressor.imageCount.replace('{count}', String(images.length))}
            </h4>
            <button
              onClick={clearAllImages}
              className="flex items-center gap-1.5 text-red-500 hover:text-red-600 transition-colors duration-200 text-sm"
            >
              <Trash2 className="h-4 w-4" />
              {t.imageCompressor.clearAll}
            </button>
          </div>

          {/* Stats */}
          {doneCount > 0 && (
            <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-200">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <span className="text-gray-600">
                  {t.imageCompressor.completed}: <span className="font-medium text-gray-900">{doneCount}/{images.length}</span>
                </span>
                <span className="text-gray-600">
                  {t.imageCompressor.originalSize}: <span className="font-medium text-gray-900">{formatFileSize(totalOriginalSize)}</span>
                </span>
                <span className="text-gray-600">
                  {t.imageCompressor.compressedSize}: <span className="font-medium text-gray-900">{formatFileSize(totalCompressedSize)}</span>
                </span>
                {totalOriginalSize > 0 && totalCompressedSize > 0 && (
                  <span className="text-green-600 font-medium">
                    {t.imageCompressor.reduced} {getCompressionRatio(totalOriginalSize, totalCompressedSize)}%
                  </span>
                )}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {images.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4 flex items-center gap-4">
                {/* Thumbnail */}
                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={item.previewUrl} alt={item.fileName} className="w-full h-full object-cover" />
                </div>

                {/* Info */}
                <div className="flex-grow min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.fileName}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(item.originalSize)}</p>
                  {item.status === 'done' && (
                    <p className="text-xs text-green-600">
                      {t.imageCompressor.compressedTo}: {formatFileSize(item.compressedSize)} ({t.imageCompressor.reducedBy} {getCompressionRatio(item.originalSize, item.compressedSize)}%)
                    </p>
                  )}
                  {item.status === 'error' && <p className="text-xs text-red-500">{item.errorMsg}</p>}
                  {item.status === 'compressing' && <p className="text-xs text-gray-500">{t.imageCompressor.compressing}</p>}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {item.status === 'done' && item.compressedUrl && (
                    <button
                      onClick={() => downloadSingleImage(item)}
                      className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                      title={t.imageCompressor.download}
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={() => removeImage(item.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200"
                    title={t.imageCompressor.delete}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compression Settings */}
      {images.length > 0 && (
        <div className="mb-8">
          <h4 className="text-lg font-medium mb-4 flex items-center text-gray-900">
            <Settings className="h-5 w-5 text-gray-600 mr-2" />
            {t.imageCompressor.settings}
          </h4>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-gray-700">{t.imageCompressor.quality}</label>
                <span className="text-gray-900 font-medium">{compressionQuality}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={compressionQuality}
                onChange={(e) => setCompressionQuality(Number(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-900"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>{t.imageCompressor.lowQuality}</span>
                <span>{t.imageCompressor.mediumQuality}</span>
                <span>{t.imageCompressor.highQuality}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-3">
          <button
            onClick={compressAllImages}
            className="btn-primary flex items-center justify-center gap-2"
            disabled={pendingCount === 0 || isBatchCompressing}
          >
            {isBatchCompressing ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t.imageCompressor.compressing}
              </>
            ) : (
              <>
                <Settings className="h-4 w-4" />
                {t.imageCompressor.compressAll} ({pendingCount}{t.imageCompressor.pending})
              </>
            )}
          </button>

          {doneCount > 0 && (
            <button
              onClick={downloadAllImages}
              className="btn-secondary flex items-center justify-center gap-2"
            >
              <Package className="h-4 w-4" />
              {doneCount === 1 ? t.imageCompressor.downloading : t.imageCompressor.downloadAll}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default ImageCompressorTool
