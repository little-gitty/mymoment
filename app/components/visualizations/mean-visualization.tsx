"use client"

import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface MeanVisualizationProps {
  data: number[]
  setData: (data: number[]) => void
}

export default function MeanVisualization({ data, setData }: MeanVisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [showMean, setShowMean] = useState(false)
  const [animating, setAnimating] = useState(false)

  const mean = data.reduce((sum, val) => sum + val, 0) / data.length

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

    const yScale = d3.scaleLinear().domain([0, 1]).range([height, 0])

    const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`)

    // Add axes
    g.append("g").attr("transform", `translate(0,${height})`).call(d3.axisBottom(xScale))

    g.append("g").call(d3.axisLeft(yScale).tickFormat(() => ""))

    // Add data points
    const circles = g
      .selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", (d) => xScale(d))
      .attr("cy", height / 2)
      .attr("r", 6)
      .attr("fill", "#3b82f6")
      .attr("stroke", "#1e40af")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")

    // Add mean line
    if (showMean) {
      g.append("line")
        .attr("x1", xScale(mean))
        .attr("x2", xScale(mean))
        .attr("y1", 0)
        .attr("y2", height)
        .attr("stroke", "#ef4444")
        .attr("stroke-width", 3)
        .attr("stroke-dasharray", "5,5")

      g.append("text")
        .attr("x", xScale(mean))
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .attr("fill", "#ef4444")
        .attr("font-weight", "bold")
        .text(`Mean: ${mean.toFixed(2)}`)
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
  }, [data, showMean, setData, mean])

  const animateToMean = () => {
    if (!svgRef.current || animating) return

    setAnimating(true)
    const svg = d3.select(svgRef.current)
    const circles = svg.selectAll("circle")

    circles
      .transition()
      .duration(2000)
      .ease(d3.easeCubicInOut)
      .attr(
        "cx",
        d3
          .scaleLinear()
          .domain(d3.extent(data) as [number, number])
          .range([0, 800 - 80])(mean),
      )
      .on("end", () => setAnimating(false))
  }

  const resetPoints = () => {
    if (!svgRef.current || animating) return

    const svg = d3.select(svgRef.current)
    const circles = svg.selectAll("circle")
    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(data) as [number, number])
      .range([0, 800 - 80])

    circles
      .transition()
      .duration(1000)
      .ease(d3.easeCubicInOut)
      .attr("cx", (d: any) => xScale(d))
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Current Mean</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{mean.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Data Points</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-700">{data.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Range</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-700">{(Math.max(...data) - Math.min(...data)).toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 flex-wrap">
        <Button onClick={() => setShowMean(!showMean)} variant="outline">
          {showMean ? "Hide" : "Show"} Mean Line
        </Button>
        <Button onClick={animateToMean} disabled={animating}>
          Animate to Mean
        </Button>
        <Button onClick={resetPoints} disabled={animating} variant="outline">
          Reset Points
        </Button>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Instructions:</h3>
        <ul className="text-sm space-y-1 text-gray-600">
          <li>• Drag the blue points left or right to change their values</li>
          <li>• Watch how the mean (red dashed line) updates in real-time</li>
          <li>• Click "Animate to Mean" to see all points converge to the average</li>
          <li>• The mean represents the balance point of your data</li>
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
