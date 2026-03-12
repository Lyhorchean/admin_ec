import React from 'react'
import {
  Box,
  Dialog,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tooltip,
  Typography
} from '@mui/material'
import FormatBoldRoundedIcon from '@mui/icons-material/FormatBoldRounded'
import FormatItalicRoundedIcon from '@mui/icons-material/FormatItalicRounded'
import FormatUnderlinedRoundedIcon from '@mui/icons-material/FormatUnderlinedRounded'
import StrikethroughSRoundedIcon from '@mui/icons-material/StrikethroughSRounded'
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded'
import FormatListNumberedRoundedIcon from '@mui/icons-material/FormatListNumberedRounded'
import FormatAlignLeftRoundedIcon from '@mui/icons-material/FormatAlignLeftRounded'
import FormatAlignCenterRoundedIcon from '@mui/icons-material/FormatAlignCenterRounded'
import FormatAlignRightRoundedIcon from '@mui/icons-material/FormatAlignRightRounded'
import FormatAlignJustifyRoundedIcon from '@mui/icons-material/FormatAlignJustifyRounded'
import LinkRoundedIcon from '@mui/icons-material/LinkRounded'
import LinkOffRoundedIcon from '@mui/icons-material/LinkOffRounded'
import FullscreenRoundedIcon from '@mui/icons-material/FullscreenRounded'
import FullscreenExitRoundedIcon from '@mui/icons-material/FullscreenExitRounded'
import {
  formatForExecCommand,
  normalizeEditorHtml,
  richTextEditorSx,
  sanitizeRichTextHtml
} from '../utils/richTextUtils'

const TOOLBAR_BUTTON_SX = {
  width: 32,
  height: 32,
  borderRadius: 1.4,
  color: 'text.secondary',
  '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
}

function ToolbarButton({ title, onClick, children }) {
  return (
    <Tooltip title={title}>
      <IconButton size="small" onClick={onClick} sx={TOOLBAR_BUTTON_SX}>
        {children}
      </IconButton>
    </Tooltip>
  )
}

const BLOCK_FORMAT_OPTIONS = [
  { value: 'paragraph', label: 'Paragraph' },
  { value: 'h1', label: 'Heading 1' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'h4', label: 'Heading 4' },
  { value: 'h5', label: 'Heading 5' },
  { value: 'h6', label: 'Heading 6' }
]

function normalizeBlockFormat(value) {
  const raw = String(value || '').replace(/[<>]/g, '').trim().toLowerCase()
  if (!raw || raw === 'div' || raw === 'p') return 'paragraph'
  if (/^h[1-6]$/.test(raw)) return raw
  return 'paragraph'
}

export default function RichTextEditor({
  label = 'Description',
  value,
  onChange,
  minHeight = 320,
  placeholder = 'Write something awesome...'
}) {
  const inlineEditorRef = React.useRef(null)
  const fullscreenEditorRef = React.useRef(null)
  const [blockFormat, setBlockFormat] = React.useState('paragraph')
  const [isFullscreen, setIsFullscreen] = React.useState(false)

  React.useEffect(() => {
    const normalized = normalizeEditorHtml(value || '')
    ;[inlineEditorRef.current, fullscreenEditorRef.current].forEach((editor) => {
      if (!editor) return
      if (document.activeElement === editor) return
      if (editor.innerHTML !== normalized) {
        editor.innerHTML = normalized
      }
    })
  }, [value, isFullscreen])

  React.useEffect(() => {
    if (!isFullscreen) return
    const timeoutId = window.setTimeout(() => {
      fullscreenEditorRef.current?.focus()
    }, 0)
    return () => window.clearTimeout(timeoutId)
  }, [isFullscreen])

  const emitValue = React.useCallback((nextHtml) => onChange(typeof nextHtml === 'string' ? nextHtml : ''), [onChange])

  const syncBlockFormatForElement = React.useCallback((editor) => {
    if (!editor) return
    const selection = window.getSelection()
    const isInEditorSelection =
      document.activeElement === editor ||
      (selection?.anchorNode ? editor.contains(selection.anchorNode) : false)

    if (!isInEditorSelection) return
    const detected = normalizeBlockFormat(document.queryCommandValue('formatBlock'))
    setBlockFormat((current) => (current === detected ? current : detected))
  }, [])

  const commitEditorValue = React.useCallback(
    (editor) => {
      if (!editor) return
      const sanitized = sanitizeRichTextHtml(editor.innerHTML)
      if (editor.innerHTML !== sanitized) {
        editor.innerHTML = sanitized
      }
      onChange(sanitized)
    },
    [onChange]
  )

  const runCommand = React.useCallback(
    (editor, command, commandValue = null) => {
      if (!editor) return
      editor.focus()
      document.execCommand(command, false, commandValue)
      emitValue(editor.innerHTML)
      syncBlockFormatForElement(editor)
    },
    [emitValue, syncBlockFormatForElement]
  )

  const handleToggleFullscreen = React.useCallback(
    (editor) => {
      commitEditorValue(editor)
      setIsFullscreen((current) => !current)
    },
    [commitEditorValue]
  )

  const renderEditorSurface = (fullscreenMode) => {
    const currentRef = fullscreenMode ? fullscreenEditorRef : inlineEditorRef

    return (
      <Paper
        variant="outlined"
        sx={{
          borderRadius: fullscreenMode ? 0 : 2,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          height: fullscreenMode ? '100%' : 'auto'
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.3}
          useFlexGap
          flexWrap="wrap"
          sx={{ px: 1, py: 0.7, bgcolor: '#f8fafc', borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <FormControl size="small" sx={{ minWidth: 136 }}>
            <Select
              value={blockFormat}
              onChange={(event) => {
                const nextFormat = event.target.value
                setBlockFormat(nextFormat)
                runCommand(currentRef.current, 'formatBlock', formatForExecCommand(nextFormat))
              }}
              sx={{
                '& .MuiSelect-select': {
                  py: 0.65,
                  px: 1.2,
                  fontSize: 14,
                  fontWeight: 500
                }
              }}
            >
              {BLOCK_FORMAT_OPTIONS.map((item) => (
                <MenuItem key={item.value} value={item.value}>
                  {item.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.3 }} />

          <ToolbarButton title="Bold" onClick={() => runCommand(currentRef.current, 'bold')}>
            <FormatBoldRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Italic" onClick={() => runCommand(currentRef.current, 'italic')}>
            <FormatItalicRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Underline" onClick={() => runCommand(currentRef.current, 'underline')}>
            <FormatUnderlinedRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Strikethrough" onClick={() => runCommand(currentRef.current, 'strikeThrough')}>
            <StrikethroughSRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.3 }} />

          <ToolbarButton title="Bulleted list" onClick={() => runCommand(currentRef.current, 'insertUnorderedList')}>
            <FormatListBulletedRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Numbered list" onClick={() => runCommand(currentRef.current, 'insertOrderedList')}>
            <FormatListNumberedRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.3 }} />

          <ToolbarButton title="Align left" onClick={() => runCommand(currentRef.current, 'justifyLeft')}>
            <FormatAlignLeftRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Align center" onClick={() => runCommand(currentRef.current, 'justifyCenter')}>
            <FormatAlignCenterRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Align right" onClick={() => runCommand(currentRef.current, 'justifyRight')}>
            <FormatAlignRightRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Justify" onClick={() => runCommand(currentRef.current, 'justifyFull')}>
            <FormatAlignJustifyRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.3 }} />

          <ToolbarButton
            title="Add link"
            onClick={() => {
              const rawHref = window.prompt('Enter a link URL (https://...)')
              if (!rawHref) return
              const href = rawHref.trim()
              if (!href) return
              runCommand(currentRef.current, 'createLink', href)
            }}
          >
            <LinkRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton title="Remove link" onClick={() => runCommand(currentRef.current, 'unlink')}>
            <LinkOffRoundedIcon sx={{ fontSize: 18 }} />
          </ToolbarButton>
          <ToolbarButton
            title="Clear formatting"
            onClick={() => {
              const editor = currentRef.current
              if (!editor) return
              editor.focus()
              document.execCommand('removeFormat', false)
              document.execCommand('formatBlock', false, '<p>')
              emitValue(editor.innerHTML)
              setBlockFormat('paragraph')
            }}
          >
            <Typography sx={{ fontSize: 13, fontWeight: 800, lineHeight: 1 }}>Tx</Typography>
          </ToolbarButton>

          <Box sx={{ ml: 'auto' }}>
            <ToolbarButton
              title={fullscreenMode ? 'Exit fullscreen' : 'Fullscreen'}
              onClick={() => handleToggleFullscreen(currentRef.current)}
            >
              {fullscreenMode ? (
                <FullscreenExitRoundedIcon sx={{ fontSize: 18 }} />
              ) : (
                <FullscreenRoundedIcon sx={{ fontSize: 18 }} />
              )}
            </ToolbarButton>
          </Box>
        </Stack>

        <Box
          ref={currentRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          onInput={(event) => emitValue(event.currentTarget.innerHTML)}
          onKeyUp={(event) => syncBlockFormatForElement(event.currentTarget)}
          onMouseUp={(event) => syncBlockFormatForElement(event.currentTarget)}
          onFocus={(event) => syncBlockFormatForElement(event.currentTarget)}
          onBlur={(event) => commitEditorValue(event.currentTarget)}
          onPaste={(event) => {
            event.preventDefault()
            const plainText = event.clipboardData.getData('text/plain')
            document.execCommand('insertText', false, plainText)
          }}
          sx={{
            p: 1.6,
            minHeight: fullscreenMode ? 260 : minHeight,
            flex: fullscreenMode ? 1 : 'unset',
            maxHeight: fullscreenMode ? 'none' : 470,
            overflowY: 'auto',
            bgcolor: 'common.white',
            ...richTextEditorSx,
            '&:empty:before': {
              content: 'attr(data-placeholder)',
              color: '#94a3b8'
            }
          }}
        />
      </Paper>
    )
  }

  return (
    <Stack spacing={0.8}>
      {label ? (
        <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {label}
        </Typography>
      ) : null}
      {!isFullscreen ? renderEditorSurface(false) : null}

      <Dialog
        open={isFullscreen}
        fullScreen
        TransitionProps={{ timeout: 0 }}
        onClose={() => {
          commitEditorValue(fullscreenEditorRef.current)
          setIsFullscreen(false)
        }}
      >
        <Stack sx={{ p: { xs: 1, sm: 2 }, height: '100%', bgcolor: 'background.default' }}>
          {renderEditorSurface(true)}
        </Stack>
      </Dialog>
    </Stack>
  )
}
