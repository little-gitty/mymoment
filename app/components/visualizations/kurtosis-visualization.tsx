"use client"

import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface KurtosisVisualizationProps {
  data: number[]
  setData: (data: number[]) => void
}

export default function KurtosisVisualization({ data, setData }: KurtosisVisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [showDistribution, setShowDistribution] = useState(true)

  const mean = data.reduce((sum, val) => sum + val, 0) / data.length
  const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length
  const stdDev = Math.sqrt(variance)
  const kurtosis = data.reduce((sum, val) => sum + Math.pow((val - mean) / stdDev, 4), 0) / data.length - 3

  const getKurtosisDescription = (kurt: number) => {
    if (kurt > 0.5) return "Leptokurtic (Heavy Tails)"
    if (kurt < -0.5) return "Platykurtic (Light Tails)"
    return "Mesokurtic (Normal-like)"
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

    // Create histogram
    if (showDistribution) {
      const histogram = d3
        .histogram()
        .domain(xScale.domain() as [number, number])
        .thresholds(xScale.ticks(15))

      const bins = histogram(data)
      const yScale = d3
        .scaleLinear()
        .domain([0, d3.max(bins, (d) => d.length) || 0])
        .range([height, height * 0.2])

      g.selectAll(".bar")
        .data(bins)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", (d) => xScale(d.x0 || 0))
        .attr("y", (d) => yScale(d.length))
        .attr("width", (d) => Math.max(0, xScale(d.x1 || 0) - xScale(d.x0 || 0) - 1))
        .attr("height", (d) => height - yScale(d.length))
        .attr("fill", "#8b5cf6")
        .attr("opacity", 0.7)

      // Add normal distribution overlay for comparison
      const normalData = []
      for (let i = 0; i < 100; i++) {
        const x = d3.min(data)! + ((d3.max(data)! - d3.min(data)!) * i) / 99
        const y = Math.exp(-0.5 * Math.pow((x - mean) / stdDev, 2)) / (stdDev * Math.sqrt(2 * Math.PI))
        normalData.push({ x, y })
      }

      const normalYScale = d3
        .scaleLinear()
        .domain([0, d3.max(normalData, (d) => d.y) || 0])
        .range([height, height * 0.2])

      const line = d3
        .line<{ x: number; y: number }>()
        .x((d) => xScale(d.x))
        .y((d) => normalYScale(d.y))
        .curve(d3.curveBasis)

      g.append("path")
        .datum(normalData)
        .attr("fill", "none")
        .attr("stroke", "#ef4444")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5,5")
        .attr("d", line)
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

    // Add data points with different colors for extreme values
    const circles = g
      .selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", (d) => xScale(d))
      .attr("cy", height * 0.9)
      .attr("r", 6)
      .attr("fill", (d) => {
        const zScore = Math.abs((d - mean) / stdDev)
        return zScore > 2 ? "#dc2626" : "#8b5cf6"
      })
      .attr("stroke", (d) => {
        const zScore = Math.abs((d - mean) / stdDev)
        return zScore > 2 ? "#991b1b" : "#7c3aed"
      })
      .attr("stroke-width", 2)
      .style("cursor", "pointer")

    // Highlight extreme values
    circles
      .filter((d: number) => Math.abs((d - mean) / stdDev) > 2)
      .attr("r", 8)
      .style("animation", "pulse 2s infinite")

    // Add drag behavior
    const drag = d3
      .drag<SVGCircleElement, number>()
      .on("start", function () {
        d3.select(this).attr("r", 10)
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
  }, [data, showDistribution, setData, mean, stdDev, kurtosis])

  const addExtremeValues = () => {
    const range = Math.max(...data) - Math.min(...data)
    const newData = [...data]
    // Add some extreme values
    newData.push(mean + 3 * stdDev)
    newData.push(mean - 3 * stdDev)
    newData.push(mean + 2.5 * stdDev)
    newData.push(mean - 2.5 * stdDev)
    setData(newData)
  }

  const removeExtremes = () => {
    const newData = data.filter((d) => Math.abs((d - mean) / stdDev) < 2)
    setData(newData)
  }

  const makeFlat = () => {
    const min = Math.min(...data)
    const max = Math.max(...data)
    const newData = data.map((_, index) => {
      return min + (max - min) * Math.random()
    })
    setData(newData)
  }

  const makePeaked = () => {
    const newData = data.map(() => {
      const random = Math.random()
      if (random < 0.7) {
        return mean + (Math.random() - 0.5) * stdDev * 0.5
      } else {
        return mean + (Math.random() - 0.5) * stdDev * 3
      }
    })
    setData(newData)
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Excess Kurtosis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{kurtosis.toFixed(3)}</div>
            <div className="text-sm text-gray-600 mt-1">{getKurtosisDescription(kurtosis)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Extreme Values</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {data.filter((d) => Math.abs((d - mean) / stdDev) > 2).length}
            </div>
            <div className="text-sm text-gray-600 mt-1">{"|z-score| > 2"}</div>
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
      </div>

      <div className="flex gap-4 flex-wrap">
        <Button onClick={() => setShowDistribution(!showDistribution)} variant="outline">
          {showDistribution ? "Hide" : "Show"} Distribution
        </Button>
        <Button onClick={addExtremeValues}>Add Extreme Values</Button>
        <Button onClick={removeExtremes} variant="outline">
          Remove Extremes
        </Button>
        <Button onClick={makePeaked}>Make Peaked</Button>
        <Button onClick={makeFlat} variant="outline">
          Make Flat
        </Button>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Instructions:</h3>
        <ul className="text-sm space-y-1 text-gray-600">
          <li>{"• Red points are extreme values (|z-score| > 2)"}</li>
          <li>• Purple histogram shows your data distribution</li>
          <li>• Red dashed line shows normal distribution for comparison</li>
          <li>• High kurtosis = heavy tails and sharp peak</li>
          <li>• Low kurtosis = light tails and flat peak</li>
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
