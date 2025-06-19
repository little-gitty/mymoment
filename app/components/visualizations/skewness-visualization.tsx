"use client"

import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SkewnessVisualizationProps {
  data: number[]
  setData: (data: number[]) => void
}

export default function SkewnessVisualization({ data, setData }: SkewnessVisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [showDistribution, setShowDistribution] = useState(false)

  const mean = data.reduce((sum, val) => sum + val, 0) / data.length
  const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length
  const stdDev = Math.sqrt(variance)
  const skewness = data.reduce((sum, val) => sum + Math.pow((val - mean) / stdDev, 3), 0) / data.length

  const getSkewnessDescription = (skew: number) => {
    if (skew > 0.5) return "Right Skewed (Positive)"
    if (skew < -0.5) return "Left Skewed (Negative)"
    return "Approximately Symmetric"
  }

  useEffect(() => {
    if (!svgRef.current) return

    const svg = d3.select(svgRef.current)
    svg.selectAll("*").remove()

    const margin = { top: 20, right: 20, bottom: 40, left: 40 }
    const width = 800 - margin.left - margin.right
    const height = 400 - margin.bottom - margin.top

    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(data) as [number, number])
      .range([0, width])

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`)

    // Add axes
    g.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(xScale))

    // Create histogram if showing distribution
    if (showDistribution) {
      const histogram = d3
        .histogram()
        .domain(xScale.domain() as [number, number])
        .thresholds(xScale.ticks(20))

      const bins = histogram(data)
      const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(bins, (d) => d.length) || 0])
        .range([height, height * 0.3])

      g.selectAll(".bar")
        .data(bins)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", (d) => xScale(d.x0 || 0))
        .attr("y", (d) => yScale(d.length))
        .attr("width", (d) => Math.max(0, xScale(d.x1 || 0) - xScale(d.x0 || 0) - 1))
        .attr("height", (d) => height - yScale(d.length))
        .attr("fill", "#f97316")
        .attr("opacity", 0.7)
    }

    // Add mean line
    g.append("line")
      .attr("x1", xScale(mean))
      .attr("x2", xScale(mean))
      .attr("y1", 0)
      .attr("y2", height)
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "3,3")

    // Add data points
    const circles = g
      .selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", (d) => xScale(d))
      .attr("cy", height * 0.8)
      .attr("r", 6)
      .attr("fill", "#f97316")
      .attr("stroke", "#ea580c")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")

    // Add skewness indicator arrow
    const arrowDirection = skewness > 0 ? 1 : -1
    const arrowStart = xScale(mean)
    const arrowEnd = arrowStart + arrowDirection * Math.abs(skewness) * 50

    if (Math.abs(skewness) > 0.1) {
      g.append("line")
        .attr("x1", arrowStart)
        .attr("x2", arrowEnd)
        .attr("y1", height * 0.1)
        .attr("y2", height * 0.1)
        .attr("stroke", "#7c3aed")
        .attr("stroke-width", 3)
        .attr("marker-end", "url(#arrowhead)")

      // Add arrowhead marker
      svg
        .append("defs")
        .append("marker")
        .attr("id", "arrowhead")
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 8)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("d", "M0,-5L10,0L0,5")
        .attr("fill", "#7c3aed")
    }

    // Add drag behavior
    const drag = d3
      .drag<SVGCircleElement, number>()
      .on("start", function () {
        d3.select(this).attr("r", 8)
      })
      .on("drag", function (event, d) {
        const newX = Math.max(0, Math.min(width, event.x))
        const newValue = xScale.invert(newX)

        d3.select(this).attr("cx", newX)

        // Update data
        const index = data.indexOf(d)
        const newData = [...data]
        newData[index] = newValue
        setData(newData)
      })
      .on("end", function () {
        d3.select(this).attr("r", 6)
      })

    circles.call(drag)
  }, [data, showDistribution, setData, mean, skewness])

  const makeRightSkewed = () => {
    const sortedData = [...data].sort((a, b) => a - b)
    const newData = sortedData.map((val, index) => {
      const factor = Math.pow(index / (sortedData.length - 1), 2)
      return mean + (val - mean) * (1 + factor)
    })
    setData(newData)
  }

  const makeLeftSkewed = () => {
    const sortedData = [...data].sort((a, b) => b - a)
    const newData = sortedData.map((val, index) => {
      const factor = Math.pow(index / (sortedData.length - 1), 2)
      return mean + (val - mean) * (1 + factor)
    })
    setData(newData)
  }

  const makeSymmetric = () => {
    const sortedData = [...data].sort((a, b) => a - b)
    const newData = sortedData.map((val, index) => {
      const position = (index / (sortedData.length - 1) - 0.5) * 2
      return mean + position * stdDev * 2
    })
    setData(newData)
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Skewness</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{skewness.toFixed(3)}</div>
            <div className="text-sm text-gray-600 mt-1">{getSkewnessDescription(skewness)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Mean</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{mean.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Std Deviation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">{stdDev.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 flex-wrap">
        <Button onClick={() => setShowDistribution(!showDistribution)} variant="outline">
          {showDistribution ? "Hide" : "Show"} Distribution
        </Button>
        <Button onClick={makeRightSkewed}>Make Right Skewed</Button>
        <Button onClick={makeLeftSkewed}>Make Left Skewed</Button>
        <Button onClick={makeSymmetric} variant="outline">
          Make Symmetric
        </Button>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Instructions:</h3>
        <ul className="text-sm space-y-1 text-gray-600">
          <li>• Drag points to create asymmetric distributions</li>
          <li>• Purple arrow shows direction and magnitude of skewness</li>
          <li>• Positive skewness: tail extends to the right</li>
          <li>• Negative skewness: tail extends to the left</li>
          <li>• Zero skewness: symmetric distribution</li>
        </ul>
      </div>

      <svg
        ref={svgRef}
        width="800"
        height="400"
        className="border rounded-lg bg-white w-full"
        viewBox="0 0 800 400"
        preserveAspectRatio="xMidYMid meet"
      />
    </div>
  )
}
