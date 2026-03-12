import { alpha, createTheme } from '@mui/material/styles'

function getPalette(mode) {
  const isDark = mode === 'dark'

  return {
    mode,
    primary: { main: isDark ? '#2DD4BF' : '#0F766E' },
    secondary: { main: isDark ? '#67E8F9' : '#0284C7' },
    success: {
      main: isDark ? '#57D9A3' : '#22C55E'
    },
    warning: {
      main: isDark ? '#F7C948' : '#FFAB00'
    },
    error: {
      main: isDark ? '#FF8080' : '#FF5630'
    },
    background: {
      default: isDark ? '#0B1220' : '#F6F8FA',
      paper: isDark ? '#111C2D' : '#FFFFFF'
    },
    text: {
      primary: isDark ? '#E6EDF6' : '#1C252E',
      secondary: isDark ? '#9FB0C2' : '#637381'
    },
    divider: isDark ? 'rgba(145,158,171,0.24)' : 'rgba(145,158,171,0.2)'
  }
}

export function createAppTheme(mode = 'light') {
  const isDark = mode === 'dark'
  const palette = getPalette(mode)

  return createTheme({
    palette,
    shape: { borderRadius: 8 },
    typography: {
      fontFamily: ['"Manrope"', '"Segoe UI"', '"Noto Sans"', 'sans-serif'].join(','),
      h1: { fontWeight: 800, letterSpacing: '-0.025em' },
      h2: { fontWeight: 800, letterSpacing: '-0.02em' },
      h3: { fontWeight: 700, letterSpacing: '-0.02em' },
      h4: { fontWeight: 700, letterSpacing: '-0.015em' },
      h5: { fontWeight: 700, letterSpacing: '-0.01em' },
      h6: { fontWeight: 700 },
      button: { fontWeight: 700, letterSpacing: '0.01em', textTransform: 'none' }
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '*': {
            boxSizing: 'border-box'
          },
          '::selection': {
            backgroundColor: alpha(palette.primary.main, 0.2)
          },
          body: {
            margin: 0,
            color: palette.text.primary,
            backgroundColor: palette.background.default,
            backgroundImage: isDark
              ? 'radial-gradient(circle at top right, rgba(45,212,191,0.08), transparent 38%)'
              : 'radial-gradient(circle at top right, rgba(15,118,110,0.08), transparent 34%)',
            minHeight: '100vh'
          },
          '#root': {
            minHeight: '100vh'
          }
        }
      },
      MuiPaper: {
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundImage: 'none',
            border: `1px solid ${isDark ? theme.palette.divider : alpha(theme.palette.primary.main, 0.12)}`,
            boxShadow: isDark ? 'none' : `0 2px 10px ${alpha('#0F172A', 0.05)}`
          })
        }
      },
      MuiCard: {
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundColor: theme.palette.background.paper,
            border: isDark ? `1px solid ${theme.palette.divider}` : 'none',
            boxShadow: isDark
              ? `0 4px 14px ${alpha('#000000', 0.22)}`
              : `0 6px 18px ${alpha('#0F172A', 0.08)}`
          })
        }
      },
      MuiAppBar: {
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundImage: 'none',
            borderBottom: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            backdropFilter: 'none'
          })
        }
      },
      MuiDrawer: {
        styleOverrides: {
          paper: ({ theme }) => ({
            backgroundColor: theme.palette.background.paper,
            backgroundImage: 'none',
            backdropFilter: 'none'
          })
        }
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true
        },
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 8,
            paddingInline: 16,
            transition: 'background-color 160ms ease, box-shadow 160ms ease',
            '&.MuiButton-text': {
              color: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.08)
              }
            }
          }),
          containedPrimary: ({ theme }) => ({
            backgroundImage: 'none',
            backgroundColor: theme.palette.primary.main,
            boxShadow: `0 3px 10px ${alpha(theme.palette.primary.main, 0.25)}`,
            '&:hover': {
              backgroundColor: theme.palette.primary.dark,
              boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
            }
          }),
          outlined: ({ theme }) => ({
            borderColor: alpha(theme.palette.primary.main, 0.4),
            '&:hover': {
              borderColor: theme.palette.primary.main,
              backgroundColor: alpha(theme.palette.primary.main, 0.08)
            }
          })
        }
      },
      MuiIconButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 8,
            border: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            '&:hover': {
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              borderColor: alpha(theme.palette.primary.main, 0.35)
            }
          })
        }
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 8,
            backgroundColor: theme.palette.background.paper,
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha(theme.palette.text.primary, 0.16)
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha(theme.palette.primary.main, 0.46)
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: theme.palette.primary.main,
              boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.2)}`
            }
          })
        }
      },
      MuiChip: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 6,
            border: `1px solid ${alpha(theme.palette.text.primary, 0.12)}`
          })
        }
      },
      MuiDialog: {
        styleOverrides: {
          paper: ({ theme }) => ({
            borderRadius: 10,
            border: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            backgroundImage: 'none'
          })
        }
      },
      MuiMenu: {
        styleOverrides: {
          paper: ({ theme }) => ({
            borderRadius: 10,
            border: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.paper,
            boxShadow: isDark
              ? `0 8px 20px ${alpha('#000000', 0.28)}`
              : `0 8px 20px ${alpha('#0F172A', 0.1)}`
          })
        }
      },
      MuiDataGrid: {
        styleOverrides: {
          root: ({ theme }) => ({
            border: 0,
            '--DataGrid-containerBackground': theme.palette.background.paper,
            '--DataGrid-rowBorderColor': alpha(theme.palette.text.primary, isDark ? 0.22 : 0.08),
            '--DataGrid-rowHeight': '54px',
            '& .MuiDataGrid-columnHeaders': {
              backgroundColor: alpha(theme.palette.primary.main, isDark ? 0.14 : 0.05),
              borderBottom: `1px solid ${theme.palette.divider}`
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 700
            },
            '& .MuiDataGrid-row': {
              transition: 'background-color 160ms ease'
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: alpha(theme.palette.primary.main, isDark ? 0.08 : 0.05)
            },
            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus': {
              outline: 'none'
            },
            '& .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus-within': {
              outline: `2px solid ${alpha(theme.palette.primary.main, 0.42)}`,
              outlineOffset: '-2px'
            },
            '& .MuiDataGrid-footerContainer': {
              borderTop: `1px solid ${theme.palette.divider}`,
              backgroundColor: theme.palette.background.paper
            }
          })
        }
      }
    }
  })
}
