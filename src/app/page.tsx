"use client";

import { useState, useTransition } from "react";
import type { ChangeEvent } from "react";
import Image from "next/image";
import {
  analyzeWasteImage,
  type AnalyzeWasteImageOutput,
} from "@/ai/flows/analyze-waste-image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, UploadCloud, Leaf, RefreshCw } from "lucide-react";
import { ResultsCard } from "@/components/results-card";

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        resolve(event.target.result as string);
      } else {
        reject(new Error("Failed to read file."));
      }
    };
    reader.onerror = (error) => {
      reject(error);
    };
    reader.readAsDataURL(file);
  });
}

export default function Home() {
  const [isPending, startTransition] = useTransition();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeWasteImageOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const dataUri = await readFileAsDataURL(file);
        setImagePreview(URL.createObjectURL(file));
        setImageDataUri(dataUri);
        setError(null);
        setResult(null);
      } catch (err) {
        setError("Error reading file. Please try again.");
        toast({
          variant: "destructive",
          title: "File Error",
          description: "There was a problem reading the selected file.",
        });
      }
    }
  };

  const handleReset = () => {
    setImagePreview(null);
    setImageDataUri(null);
    setResult(null);
    setError(null);
  };
  
  const handleSubmit = async () => {
    if (!imageDataUri) {
      setError("Please select an image first.");
      return;
    }

    startTransition(async () => {
      setError(null);
      try {
        const res = await analyzeWasteImage({ photoDataUri: imageDataUri });
        setResult(res);
      } catch (err) {
        let errorMessage = "An unexpected error occurred.";
        if (err instanceof Error) {
          errorMessage = err.message;
        }
        setError(errorMessage);
        toast({
          variant: "destructive",
          title: "Analysis Failed",
          description: errorMessage,
        });
      }
    });
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <Leaf className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight text-primary font-headline">
              Make DYEN Clean
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Your AI assistant for smarter waste sorting.
          </p>
        </header>

        <Card className="shadow-lg rounded-xl overflow-hidden">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-center">
              {!result ? "Upload a Waste Item" : "Analysis Results"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {result && imagePreview ? (
              <ResultsCard result={result} image={imagePreview} onReset={handleReset} />
            ) : (
              <div className="flex flex-col items-center gap-6">
                <div className="relative w-full h-64 border-2 border-dashed border-border rounded-lg flex flex-col justify-center items-center text-center p-4 transition-colors hover:border-primary/50">
                  {imagePreview ? (
                    <Image
                      src={imagePreview}
                      alt="Selected waste item"
                      fill
                      className="object-contain rounded-md"
                    />
                  ) : (
                    <>
                      <UploadCloud className="w-12 h-12 text-muted-foreground mb-2" />
                      <p className="text-muted-foreground">
                        Drag & drop or click to upload an image.
                      </p>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    aria-label="Upload waste item image"
                    disabled={isPending}
                  />
                </div>
                
                {error && <p className="text-sm text-destructive">{error}</p>}

                <Button
                  onClick={handleSubmit}
                  disabled={!imagePreview || isPending}
                  size="lg"
                  className="w-full font-semibold text-base"
                >
                  {isPending ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    <Leaf className="mr-2 h-5 w-5" />
                  )}
                  {isPending ? "Analyzing..." : "Analyze Waste"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
