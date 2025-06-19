"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MeanVisualization from "./visualizations/mean-visualization"
import VarianceVisualization from "./visualizations/variance-visualization"
import SkewnessVisualization from "./visualizations/skewness-visualization"
import KurtosisVisualization from "./visualizations/kurtosis-visualization"

interface StatisticalMomentsAppProps {
  initialData: number[]
  onBack: () => void
}

const moments = [
  {
    id: "mean",
    title: "First Moment: Mean",
    description: "The average value that represents the central tendency of your data",
    formula: "μ = Σx / n",
    color: "blue",
  },
  {
    id: "variance",
    title: "Second Moment: Variance",
    description: "Measures how spread out the data points are from the mean",
    formula: "σ² = Σ(x - μ)² / n",
    color: "green",
  },
  {
    id: "skewness",
    title: "Third Moment: Skewness",
    description: "Indicates the asymmetry of the distribution",
    formula: "Skew = Σ(x - μ)³ / (n × σ³)",
    color: "orange",
  },
  {
    id: "kurtosis",
    title: "Fourth Moment: Kurtosis",
    description: "Describes the tail behavior and peakedness of the distribution",
    formula: "Kurt = Σ(x - μ)⁴ / (n × σ⁴) - 3",
    color: "purple",
  },
]

export default function StatisticalMomentsApp({ initialData, onBack }: StatisticalMomentsAppProps) {
  const [currentCard, setCurrentCard] = useState(0)
  const [data, setData] = useState(initialData)

  const nextCard = () => {
    setCurrentCard((prev) => (prev + 1) % moments.length)
  }

  const prevCard = () => {
    setCurrentCard((prev) => (prev - 1 + moments.length) % moments.length)
  }

  const goToCard = (index: number) => {
    setCurrentCard(index)
  }

  const renderVisualization = () => {
    const props = { data, setData }

    switch (currentCard) {
      case 0:
        return <MeanVisualization {...props} />
      case 1:
        return <VarianceVisualization {...props} />
      case 2:
        return <SkewnessVisualization {...props} />
      case 3:
        return <KurtosisVisualization {...props} />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Button variant="ghost" onClick={onBack} className="flex items-center gap-2">
            <Home className="w-4 h-4" />
            Back to Home
          </Button>

          <div className="flex items-center gap-2">
            {moments.map((_, index) => (
              <button
                key={index}
                onClick={() => goToCard(index)}
                className={`w-3 h-3 rounded-full transition-colors ${
                  index === currentCard ? `bg-${moments[currentCard].color}-500` : "bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={prevCard}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={nextCard}>
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{ transform: `translateX(-${currentCard * 100}%)` }}
        >
          {moments.map((moment, index) => (
            <div key={moment.id} className="min-w-full flex-shrink-0">
              <div className="max-w-7xl mx-auto p-6">
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className={`text-2xl text-${moment.color}-600`}>{moment.title}</CardTitle>
                    <CardDescription className="text-lg">{moment.description}</CardDescription>
                    <div
                      className={`text-sm font-mono bg-${moment.color}-50 p-2 rounded border-l-4 border-${moment.color}-500`}
                    >
                      <strong>Formula:</strong> {moment.formula}
                    </div>
                  </CardHeader>
                </Card>

                <div className="bg-white rounded-lg shadow-sm p-6">{renderVisualization()}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2">
        <div className="bg-white rounded-full shadow-lg px-6 py-3 flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={prevCard}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm font-medium">
            {currentCard + 1} of {moments.length}
          </span>
          <Button variant="ghost" size="sm" onClick={nextCard}>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
