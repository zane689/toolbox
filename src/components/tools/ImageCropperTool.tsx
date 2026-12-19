import { useState, useEffect, useCallback, useRef } from 'react'
import { Upload, Download, X, Crop } from 'lucide-react'
import { useI18n } from '../../i18n/context'

function ImageCropperTool() {
  const { t } = useI18n()
  const [sourceImage, setSourceImage] = useState<string | null>(null)
  const [fileName, setFileName] = useState('')
  const [cropError, setCropError] = useState('')
  const [aspectRatio, setAspectRatio] = useState<number | null>(null)
  const [cropArea, setCropArea] = useState({ x: 0, y: 0, width: 0, height: 0 })
  const [action, setAction] = useState<'draw' | 'move' | 'resize'>('draw')
  const [resizeHandle, setResizeHandle] = useState<string | null>(null)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 })
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 })
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg')
  const [outputQuality, setOutputQuality] = useState(90)
  const containerRef = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const ratios = [
    { key: 'free', label: t.imageCropper.free, value: null as number | null },
    { key: '1:1', label: '1:1', value: 1 },
    { key: '4:3', label: '4:3', value: 4 / 3 },
    { key: '3:4', label: '3:4', value: 3 / 4 },
    { key: '16:9', label: '16:9', value: 16 / 9 },
    { key: '9:16', label: '9:16', value: 9 / 16 },
    { key: '3:2', label: '3:2', value: 3 / 2 },
    { key: '2:3', label: '2:3', value: 2 / 3 },
  ]

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setCropError(t.imageCropper.errorFileType)
      return
    }
    setCropError('')
    setFileName(file.name)
    const url = URL.createObjectURL(file)
    if (sourceImage) URL.revokeObjectURL(sourceImage)
    setSourceImage(url)
    setCropArea({ x: 0, y: 0, width: 0, height: 0 })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setCropError(t.imageCropper.errorFileType)
      return
    }
    setCropError('')
    setFileName(file.name)
    const url = URL.createObjectURL(file)
    if (sourceImage) URL.revokeObjectURL(sourceImage)
    setSourceImage(url)
    setCropArea({ x: 0, y: 0, width: 0, height: 0 })
  }

  const handleImageLoad = () => {
    const img = imgRef.current
    const container = containerRef.current
    if (!img || !container) return

    const containerWidth = container.clientWidth
    const maxHeight = Math.max(720, (window.innerHeight - 220) * 2)
    const scaleByWidth = containerWidth / img.naturalWidth
    const scaleByHeight = maxHeight / img.naturalHeight
    const scale = Math.min(scaleByWidth, scaleByHeight, 1)
    const displayWidth = img.naturalWidth * scale
    const displayHeight = img.naturalHeight * scale

    setImageSize({ width: img.naturalWidth, height: img.naturalHeight })
    setDisplaySize({ width: displayWidth, height: displayHeight })

    const fitContainerWidth = Math.min(displayWidth, containerWidth)
    const initialWidth = fitContainerWidth * 0.6
    const initialHeight = aspectRatio ? initialWidth / aspectRatio : displayHeight * 0.6
    setCropArea({
      x: (displayWidth - initialWidth) / 2,
      y: (displayHeight - initialHeight) / 2,
      width: initialWidth,
      height: initialHeight,
    })
  }
  const getMousePos = (e: React.MouseEvent | MouseEvent) => {
    const container = containerRef.current
    if (!container) return { x: 0, y: 0 }
    const rect = container.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }

  const getCursorAt = (e: React.MouseEvent) => {
    const pos = getMousePos(e)
    const handleSize = 12
    const handles = [
      { name: 'nw', x: cropArea.x - handleSize, y: cropArea.y - handleSize },
      { name: 'ne', x: cropArea.x + cropArea.width, y: cropArea.y - handleSize },
      { name: 'sw', x: cropArea.x - handleSize, y: cropArea.y + cropArea.height },
      { name: 'se', x: cropArea.x + cropArea.width, y: cropArea.y + cropArea.height },
    ]
    for (const h of handles) {
      if (pos.x >= h.x && pos.x <= h.x + handleSize * 2 && pos.y >= h.y && pos.y <= h.y + handleSize * 2) {
        return h.name
      }
    }
    if (pos.x >= cropArea.x && pos.x <= cropArea.x + cropArea.width && pos.y >= cropArea.y && pos.y <= cropArea.y + cropArea.height) {
      return 'inside'
    }
    return null
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!sourceImage) return
    e.preventDefault()
    const pos = getMousePos(e)
    const cursorAt = getCursorAt(e)

    if (cursorAt === 'inside') {
      setAction('move')
      setDragStart({ x: pos.x - cropArea.x, y: pos.y - cropArea.y })
    } else if (cursorAt && ['nw', 'ne', 'sw', 'se'].includes(cursorAt)) {
      setAction('resize')
      setResizeHandle(cursorAt)
      setDragStart(pos)
    } else {
      setAction('draw')
      setDragStart(pos)
      setCropArea({ x: pos.x, y: pos.y, width: 0, height: 0 })
    }
  }

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!containerRef.current) return
    const pos = getMousePos(e)
    const container = containerRef.current
    const rect = container.getBoundingClientRect()

    if (action === 'draw') {
      let x = Math.min(dragStart.x, pos.x)
      let y = Math.min(dragStart.y, pos.y)
      let width = Math.abs(pos.x - dragStart.x)
      let height = Math.abs(pos.y - dragStart.y)

      x = Math.max(0, Math.min(x, rect.width))
      y = Math.max(0, Math.min(y, rect.height))
      width = Math.min(width, rect.width - x)
      height = Math.min(height, rect.height - y)

      if (aspectRatio) {
        if (width / height > aspectRatio) {
          width = height * aspectRatio
        } else {
          height = width / aspectRatio
        }
      }

      setCropArea({ x, y, width, height })
    } else if (action === 'move') {
      let x = pos.x - dragStart.x
      let y = pos.y - dragStart.y
      x = Math.max(0, Math.min(x, rect.width - cropArea.width))
      y = Math.max(0, Math.min(y, rect.height - cropArea.height))
      setCropArea((prev) => ({ ...prev, x, y }))
    } else if (action === 'resize' && resizeHandle) {
      let { x, y, width, height } = cropArea

      if (resizeHandle.includes('e')) {
        width = Math.max(20, Math.min(pos.x - x, rect.width - x))
      }
      if (resizeHandle.includes('w')) {
        const newX = Math.max(0, Math.min(pos.x, x + width - 20))
        width = x + width - newX
        x = newX
      }
      if (resizeHandle.includes('s')) {
        height = Math.max(20, Math.min(pos.y - y, rect.height - y))
      }
      if (resizeHandle.includes('n')) {
        const newY = Math.max(0, Math.min(pos.y, y + height - 20))
        height = y + height - newY
        y = newY
      }

      if (aspectRatio) {
        if (width / height > aspectRatio) {
          width = height * aspectRatio
        } else {
          height = width / aspectRatio
        }
        if (resizeHandle.includes('w')) x = cropArea.x + cropArea.width - width
        if (resizeHandle.includes('n')) y = cropArea.y + cropArea.height - height
      }

      setCropArea({ x, y, width, height })
    }
  }, [action, dragStart, aspectRatio, cropArea, resizeHandle])

  const handleMouseUp = useCallback(() => {
    setAction('draw')
    setResizeHandle(null)
  }, [])

  useEffect(() => {
    if (action !== 'draw') {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [action, handleMouseMove, handleMouseUp])

  const handleCrop = () => {
    if (!sourceImage || !imgRef.current || cropArea.width < 10 || cropArea.height < 10) return

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const container = containerRef.current
    if (!container) return
    const containerWidth = container.clientWidth
    const containerHeight = container.clientHeight

    // Calculate image offset within the container (due to flex centering)
    const offsetX = Math.max(0, (containerWidth - displaySize.width) / 2)
    const offsetY = Math.max(0, (containerHeight - displaySize.height) / 2)

    const scaleX = imageSize.width / displaySize.width
    const scaleY = imageSize.height / displaySize.height

    const sourceX = (cropArea.x - offsetX) * scaleX
    const sourceY = (cropArea.y - offsetY) * scaleY
    const sourceWidth = cropArea.width * scaleX
    const sourceHeight = cropArea.height * scaleY

    // Clamp to image boundaries
    const clampedSourceX = Math.max(0, sourceX)
    const clampedSourceY = Math.max(0, sourceY)
    const clampedWidth = Math.min(sourceWidth, imageSize.width - clampedSourceX)
    const clampedHeight = Math.min(sourceHeight, imageSize.height - clampedSourceY)

    if (clampedWidth < 1 || clampedHeight < 1) return

    canvas.width = clampedWidth
    canvas.height = clampedHeight

    ctx.drawImage(
      imgRef.current,
      clampedSourceX,
      clampedSourceY,
      clampedWidth,
      clampedHeight,
      0,
      0,
      clampedWidth,
      clampedHeight
    )

    const mimeType = outputFormat
    const extension = mimeType === 'image/png' ? 'png' : 'jpg'

    canvas.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const ext = fileName.replace(/\.[^/.]+$/, '') || 'cropped'
      link.download = `cropped_${ext}.${extension}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    }, mimeType, outputQuality / 100)
  }

  const clearImage = () => {
    if (sourceImage) URL.revokeObjectURL(sourceImage)
    setSourceImage(null)
    setFileName('')
    setCropArea({ x: 0, y: 0, width: 0, height: 0 })
    setCropError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-8 border border-gray-100 animate-fade-in">
      <div className="mb-8">
        <h3 className="text-2xl font-semibold mb-6 flex items-center text-gray-900">
          <Crop className="h-6 w-6 text-gray-600 mr-2" />
          {t.imageCropper.title}
        </h3>

        {/* Upload */}
        {!sourceImage && (
          <div
            className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center hover:border-gray-400 transition-colors duration-200"
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-600 mx-auto mb-4">
              <Upload className="h-8 w-8" />
            </div>
            <p className="text-gray-600 mb-4">{t.imageCropper.dropzone}</p>
            <input
              type="file"
              className="hidden"
              id="crop-upload"
              accept="image/*"
              onChange={handleFileUpload}
              ref={fileInputRef}
            />
            <label htmlFor="crop-upload" className="btn-primary cursor-pointer inline-block">
              {t.imageCropper.uploadBtn}
            </label>
          </div>
        )}
        {cropError && <p className="text-red-500 text-sm mt-2">{cropError}</p>}
      </div>

      {/* Cropper */}
      {sourceImage && (
        <div className="space-y-6">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-gray-700 font-medium">{t.imageCropper.ratioLabel}:</span>
            {ratios.map((r) => (
              <button
                key={r.label}
                onClick={() => {
                  setAspectRatio(r.value)
                  if (cropArea.width > 0 && cropArea.height > 0 && r.value && displaySize.width > 0) {
                    const newHeight = cropArea.width / r.value
                    const newY = Math.min(cropArea.y, displaySize.height - newHeight)
                    setCropArea({ ...cropArea, y: Math.max(0, newY), height: newHeight })
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                  aspectRatio === r.value
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {r.label}
              </button>
            ))}
            <button
              onClick={clearImage}
              className="ml-auto flex items-center gap-1.5 text-red-500 hover:text-red-600 transition-colors duration-200 text-sm"
            >
              <X className="h-4 w-4" />
              {t.imageCropper.reselect}
            </button>
          </div>

          {/* Image with crop overlay */}
          <div
            ref={containerRef}
            className="relative bg-gray-100 rounded-lg cursor-crosshair select-none flex justify-center"
            onMouseDown={handleMouseDown}
            style={{ minHeight: 200, height: displaySize.height || 'auto' }}
          >
            <img
              ref={imgRef}
              src={sourceImage}
              alt={t.imageCropper.imgAlt}
              className="block"
              onLoad={handleImageLoad}
              draggable={false}
              style={{ width: displaySize.width || '100%', height: displaySize.height || 'auto' }}
            />
            {/* Crop overlay */}
            {cropArea.width > 0 && cropArea.height > 0 && (
              <div
                className="absolute border-2 border-white"
                style={{
                  left: cropArea.x,
                  top: cropArea.y,
                  width: cropArea.width,
                  height: cropArea.height,
                  cursor: 'move',
                  boxShadow: '0 0 0 1px rgba(0,0,0,0.5)',
                }}
                onMouseDown={(e) => {
                  e.stopPropagation()
                  const pos = getMousePos(e)
                  setAction('move')
                  setDragStart({ x: pos.x - cropArea.x, y: pos.y - cropArea.y })
                }}
              >
                {/* Grid lines */}
                <div className="absolute inset-0 flex pointer-events-none">
                  <div className="flex-1 border-r border-white/50" />
                  <div className="flex-1 border-r border-white/50" />
                  <div className="flex-1" />
                </div>
                <div className="absolute inset-0 flex flex-col pointer-events-none">
                  <div className="flex-1 border-b border-white/50" />
                  <div className="flex-1 border-b border-white/50" />
                  <div className="flex-1" />
                </div>
                {/* Resize handles */}
                {(['nw', 'ne', 'sw', 'se'] as const).map((h) => {
                  const style: React.CSSProperties = {
                    position: 'absolute',
                    width: 12,
                    height: 12,
                    backgroundColor: 'white',
                    border: '1px solid #374151',
                    borderRadius: 2,
                    zIndex: 10,
                  }
                  if (h.includes('n')) style.top = -6
                  if (h.includes('s')) style.bottom = -6
                  if (h.includes('w')) style.left = -6
                  if (h.includes('e')) style.right = -6
                  const cursorMap: Record<string, string> = {
                    nw: 'nw-resize',
                    ne: 'ne-resize',
                    sw: 'sw-resize',
                    se: 'se-resize',
                  }
                  return (
                    <div
                      key={h}
                      style={{ ...style, cursor: cursorMap[h] }}
                      onMouseDown={(e) => {
                        e.stopPropagation()
                        setAction('resize')
                        setResizeHandle(h)
                        setDragStart(getMousePos(e))
                      }}
                    />
                  )
                })}
              </div>
            )}
          </div>

          {/* Info */}
          {cropArea.width > 0 && cropArea.height > 0 && (
            <p className="text-sm text-gray-600">
              {t.imageCropper.cropArea}: {Math.round(cropArea.width * (imageSize.width / displaySize.width))} x{' '}
              {Math.round(cropArea.height * (imageSize.height / displaySize.height))} px
            </p>
          )}

          {/* Output Settings */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm text-gray-700 font-medium">{t.imageCropper.outputFormat}:</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setOutputFormat('image/jpeg')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    outputFormat === 'image/jpeg'
                      ? 'bg-gray-900 text-white'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  JPG
                </button>
                <button
                  onClick={() => setOutputFormat('image/png')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    outputFormat === 'image/png'
                      ? 'bg-gray-900 text-white'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {t.imageCropper.png}
                </button>
              </div>
            </div>

            {outputFormat === 'image/jpeg' && (
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-gray-700">{t.imageCropper.outputQuality}</label>
                  <span className="text-sm text-gray-900 font-medium">{outputQuality}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={outputQuality}
                  onChange={(e) => setOutputQuality(Number(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-gray-900"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>{t.imageCropper.lowQualitySmall}</span>
                  <span>{t.imageCropper.highQualityLarge}</span>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleCrop}
              className="btn-primary flex items-center justify-center gap-2"
              disabled={cropArea.width < 10 || cropArea.height < 10}
            >
              <Download className="h-4 w-4" />
              {t.imageCropper.cropBtn}
            </button>
            <p className="text-xs text-gray-500 self-center">
              {t.imageCropper.helper}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default ImageCropperTool
