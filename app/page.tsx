"use client"

import type React from "react"

import { useState } from "react"
import { Upload, Shuffle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import StatisticalMomentsApp from "./components/statistical-moments-app"

export default function HomePage() {
  const [data, setData] = useState<number[]>([])
  const [showApp, setShowApp] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const generateRandomData = () => {
    setIsLoading(true)
    setTimeout(() => {
      // Generate a mix of normal and skewed data for educational purposes
      const randomData = []
      for (let i = 0; i < 50; i++) {
        if (i < 30) {
          // Normal distribution around 50
          randomData.push(Math.random() * 40 + 30 + (Math.random() - 0.5) * 20)
        } else if (i < 40) {
          // Some higher values for skewness
          randomData.push(Math.random() * 30 + 70)
        } else {
          // Some extreme values for kurtosis demonstration
          randomData.push(Math.random() * 20 + 10)
        }
      }
      setData(randomData.map((d) => Math.round(d * 100) / 100))
      setIsLoading(false)
      setShowApp(true)
    }, 500)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsLoading(true)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const lines = text.split("\n").filter((line) => line.trim())
        const numbers: number[] = []

        lines.forEach((line) => {
          const values = line.split(",")
          values.forEach((value) => {
            const num = Number.parseFloat(value.trim())
            if (!isNaN(num)) {
              numbers.push(num)
            }
          })
        })

        if (numbers.length > 0) {
          setData(numbers.slice(0, 100)) // Limit to 100 points for performance
          setShowApp(true)
        } else {
          alert("No valid numbers found in the CSV file")
        }
      } catch (error) {
        alert("Error parsing CSV file")
      }
      setIsLoading(false)
    }
    reader.readAsText(file)
  }

  if (showApp) {
    return <StatisticalMomentsApp initialData={data} onBack={() => setShowApp(false)} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Statistical Moments</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Explore the four fundamental statistical moments through interactive visualizations. Drag data points and
            watch how mean, variance, skewness, and kurtosis change in real-time.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Your Data
              </CardTitle>
              <CardDescription>Upload a CSV file with numerical data to explore your own dataset</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="csv-upload">CSV File</Label>
                  <Input id="csv-upload" type="file" accept=".csv" onChange={handleFileUpload} disabled={isLoading} />
                </div>
                <p className="text-sm text-gray-500">
                  Supports CSV files with numerical values. Maximum 100 data points.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shuffle className="w-5 h-5" />
                Generate Sample Data
              </CardTitle>
              <CardDescription>Start with a pre-generated dataset to explore statistical concepts</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={generateRandomData} disabled={isLoading} className="w-full" size="lg">
                {isLoading ? (
                  "Generating..."
                ) : (
                  <>
                    Generate Random Dataset
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
              <p className="text-sm text-gray-500 mt-2">
                Creates a mixed dataset perfect for demonstrating all four moments
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-4 gap-4 text-center">
          <div className="p-4 bg-white rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-blue-600 mb-2">1st</div>
            <div className="font-semibold">Mean</div>
            <div className="text-sm text-gray-500">Central Tendency</div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-green-600 mb-2">2nd</div>
            <div className="font-semibold">Variance</div>
            <div className="text-sm text-gray-500">Spread</div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-orange-600 mb-2">3rd</div>
            <div className="font-semibold">Skewness</div>
            <div className="text-sm text-gray-500">Asymmetry</div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow-sm">
            <div className="text-2xl font-bold text-purple-600 mb-2">4th</div>
            <div className="font-semibold">Kurtosis</div>
            <div className="text-sm text-gray-500">Tail Behavior</div>
          </div>
        </div>
      </div>
    </div>
  )
}
