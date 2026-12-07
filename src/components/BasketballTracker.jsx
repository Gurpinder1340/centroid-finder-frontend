import { useState, useEffect } from 'react'
import {
  Paper,
  Typography,
  Box,
  Alert,
  Button
} from '@mui/material'

function BasketballTracker() {
  const [frames, setFrames] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/basketball')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to load basketball results')
        }

        return response.text()
      })
      .then(csv => {
        const rows = csv.trim().split('\n').slice(1)

        const data = rows.map(row => {
          const [time, x, y, distance, totalDistance] =
            row.split(',').map(Number)

          return {
            time,
            x,
            y,
            distance,
            totalDistance
          }
        })

        setFrames(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  const detectedFrames = frames.filter(
    frame => frame.x >= 0 && frame.y >= 0
  )

  const totalDistance = frames.length > 0
    ? frames[frames.length - 1].totalDistance
    : 0

  const path = frames.map((frame, index) => {
    if (frame.x < 0 || frame.y < 0) {
      return ''
    }

    const previous = frames[index - 1]

    if (!previous || previous.x < 0 || previous.y < 0) {
      return `M ${frame.x} ${frame.y}`
    }

    return `L ${frame.x} ${frame.y}`
  }).join(' ')

  const first = detectedFrames[0]
  const last = detectedFrames[detectedFrames.length - 1]

  if (loading) {
    return <Typography>Loading basketball results...</Typography>
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>
  }

  return (
    <Paper sx={{ p: 3, my: 3 }}>
      <Typography variant="h5" gutterBottom>
        Basketball Movement Analysis
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 1fr 1fr'
          },
          gap: 2,
          mb: 3
        }}
      >
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography>Total Distance</Typography>

          <Typography variant="h4" color="primary">
            {totalDistance.toFixed(2)} px
          </Typography>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography>Total Frames</Typography>

          <Typography variant="h4">
            {frames.length}
          </Typography>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography>Detected Frames</Typography>

          <Typography variant="h4">
            {detectedFrames.length}
          </Typography>
        </Paper>
      </Box>

      <Typography variant="h6" gutterBottom>
        Basketball Movement Path
      </Typography>

      <svg
        viewBox="0 0 1280 720"
        style={{
          width: '100%',
          backgroundColor: '#17252a',
          borderRadius: '8px'
        }}
      >
        <path
          d={path}
          fill="none"
          stroke="orange"
          strokeWidth="4"
        />

        {first && (
          <circle
            cx={first.x}
            cy={first.y}
            r="10"
            fill="lime"
          />
        )}

        {last && (
          <circle
            cx={last.x}
            cy={last.y}
            r="10"
            fill="red"
          />
        )}
      </svg>

      <Typography sx={{ mt: 2 }}>
        Green: Starting Position
      </Typography>

      <Typography>
        Orange: Movement Path
      </Typography>

      <Typography>
        Red: Ending Position
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 2 }}>
        Movement is estimated using color-based centroid
        detection on the 720p video.
      </Typography>

      <Button
        href="/api/basketball"
        variant="outlined"
        sx={{ mt: 2 }}
      >
        Download Basketball Results
      </Button>
    </Paper>
  )
}

export default BasketballTracker