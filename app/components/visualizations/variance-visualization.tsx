"use client"

import { useEffect, useRef, useState } from "react"
import * as d3 from "d3"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface VarianceVisualizationProps {
  data: number[]
  setData: (data: number[]) => void
}

export default function VarianceVisualization({ data, setData }: VarianceVisualizationProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [showVariance, setShowVariance] = useState(false)

  const mean = data.reduce((sum, val) => sum + val, 0) / data.length
  const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length
  const stdDev = Math.sqrt(variance)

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

    // Add mean line
    g.append("line")
      .attr("x1", xScale(mean))
      .attr("x2", xScale(mean))
      .attr("y1", 0)
      .attr("y2", height)
      .attr("stroke", "#ef4444")
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", "3,3")

    // Add variance bands if enabled
    if (showVariance) {
      g.append("rect")
        .attr("x", xScale(mean - stdDev))
        .attr("y", 0)
        .attr("width", xScale(mean + stdDev) - xScale(mean - stdDev))
        .attr("height", height)
        .attr("fill", "#10b981")
        .attr("opacity", 0.2)

      g.append("text")
        .attr("x", xScale(mean))
        .attr("y", height / 2)
        .attr("text-anchor", "middle")
        .attr("fill", "#059669")
        .attr("font-weight", "bold")
        .text("±1 Standard Deviation")
    }

    // Add data points with deviation lines
    const circles = g
      .selectAll("circle")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", (d) => xScale(d))
      .attr("cy", height / 2)
      .attr("r", 6)
      .attr("fill", "#10b981")
      .attr("stroke", "#059669")
      .attr("stroke-width", 2)
      .style("cursor", "pointer")

    // Add deviation lines
    g.selectAll(".deviation-line")
      .data(data)
      .enter()
      .append("line")
      .attr("class", "deviation-line")
      .attr("x1", (d) => xScale(d))
      .attr("x2", xScale(mean))
      .attr("y1", height / 2)
      .attr("y2", height / 2)
      .attr("stroke", "#6b7280")
      .attr("stroke-width", 1)
      .attr("stroke-dasharray", "2,2")
      .attr("opacity", 0.6)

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

        // Update corresponding deviation line
        const index = data.indexOf(d)
        d3.select(g.selectAll(".deviation-line").nodes()[index]).attr("x1", newX)

        // Update data
        const newData = [...data]
        newData[index] = newValue
        setData(newData)
      })
      .on("end", function () {
        d3.select(this).attr("r", 6)
      })

    circles.call(drag)
  }, [data, showVariance, setData, mean, stdDev])

  const spreadOut = () => {
    const newData = data.map((_, index) => {
      const spread = (Math.max(...data) - Math.min(...data)) * 0.8
      return mean + (Math.random() - 0.5) * spread
    })
    setData(newData)
  }

  const clusterTogether = () => {
    const newData = data.map(() => {
      return mean + (Math.random() - 0.5) * stdDev * 0.5
    })
    setData(newData)
  }

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Variance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{variance.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Std Deviation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stdDev.toFixed(2)}</div>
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
        <Button onClick={() => setShowVariance(!showVariance)} variant="outline">
          {showVariance ? "Hide" : "Show"} Variance Band
        </Button>
        <Button onClick={spreadOut}>Spread Out Points</Button>
        <Button onClick={clusterTogether} variant="outline">
          Cluster Together
        </Button>
      </div>

      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Instructions:</h3>
        <ul className="text-sm space-y-1 text-gray-600">
          <li>• Drag points to see how variance changes with data spread</li>
          <li>• Gray dashed lines show each point's deviation from the mean</li>
          <li>• The green band shows ±1 standard deviation from the mean</li>
          <li>• Higher variance = more spread out data points</li>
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
