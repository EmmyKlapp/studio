"use client";

import type { AnalyzeWasteImageOutput } from "@/ai/flows/analyze-waste-image";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListChecks, Lightbulb, Recycle, RefreshCw, AlertTriangle, CircleCheck } from "lucide-react";
import { GlassIcon, OrganicIcon, PaperIcon, PlasticIcon, UnknownIcon } from "@/components/icons";

interface ResultsCardProps {
  result: AnalyzeWasteImageOutput;
  image: string;
  onReset: () => void;
}

const categoryDetails = {
  plastic: { icon: PlasticIcon, label: "Plastic", color: "bg-blue-500" },
  paper: { icon: PaperIcon, label: "Paper", color: "bg-yellow-500" },
  glass: { icon: GlassIcon, label: "Glass", color: "bg-green-500" },
  organic: { icon: OrganicIcon, label: "Organic", color: "bg-orange-500" },
  unknown: { icon: UnknownIcon, label: "Unknown", color: "bg-gray-500" },
};

function getConfidenceColor(confidence: number) {
  if (confidence > 0.7) return "bg-primary";
  if (confidence > 0.4) return "bg-yellow-500";
  return "bg-destructive";
}

export function ResultsCard({ result, image, onReset }: ResultsCardProps) {
  const details = categoryDetails[result.category] || categoryDetails.unknown;
  const confidencePercent = Math.round(result.confidence * 100);
  const isUnknown = result.category === "unknown";

  const Icon = details.icon;
  const confidenceColor = getConfidenceColor(result.confidence);

  return (
    <div className="flex flex-col gap-6 animate-in fade-in-50 duration-500">
      <div className="relative w-full h-64 rounded-lg overflow-hidden border">
        <Image src={image} alt="Analyzed waste item" fill className="object-contain" />
      </div>
      
      <Card className="bg-background/80">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
             <div className={`p-2 rounded-full bg-muted`}>
                <Icon className="h-6 w-6 text-primary" />
             </div>
             <div>
                <CardTitle className="text-2xl font-bold">{details.label}</CardTitle>
                <CardDescription className="text-md">{result.item_description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
                    <span>Confidence Score</span>
                    <span className="font-semibold text-foreground">{confidencePercent}%</span>
                </div>
                <Progress value={confidencePercent} className="h-2 [&>*]:bg-primary" indicatorClassName={confidenceColor} />
            </div>

            <div className="border-t pt-4 space-y-4">
                <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-full bg-muted`}>
                        {isUnknown ? <AlertTriangle className="h-5 w-5 text-destructive" /> : <Recycle className="h-5 w-5 text-primary" />}
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg">{isUnknown ? 'Suggestion' : 'Recycling Advice'}</h3>
                        <p className="text-muted-foreground">{result.advice}</p>
                    </div>
                </div>

                {result.preparation_steps.length > 0 && (
                    <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full bg-muted`}>
                            <ListChecks className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">Preparation Steps</h3>
                            <ul className="list-none space-y-1 mt-1 text-muted-foreground">
                            {result.preparation_steps.map((step, index) => (
                                <li key={index} className="flex items-start gap-2">
                                    <CircleCheck className="h-4 w-4 mt-1 text-primary/70 flex-shrink-0" />
                                    <span>{step}</span>
                                </li>
                            ))}
                            </ul>
                        </div>
                    </div>
                )}
                
                {result.additional_notes && (
                    <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full bg-muted`}>
                            <Lightbulb className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-lg">Additional Notes</h3>
                            <p className="text-muted-foreground">{result.additional_notes}</p>
                        </div>
                    </div>
                )}
            </div>
        </CardContent>
      </Card>
      
      <Button onClick={onReset} size="lg" variant="outline" className="w-full font-semibold text-base">
        <RefreshCw className="mr-2 h-5 w-5" />
        Analyze Another Item
      </Button>
    </div>
  );
}
