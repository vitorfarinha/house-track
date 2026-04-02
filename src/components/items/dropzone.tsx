"use client";

import { useDropzone } from "react-dropzone";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropzoneProps {
  onFilesAccepted: (files: File[]) => void;
}

export function Dropzone({ onFilesAccepted }: DropzoneProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      onFilesAccepted(acceptedFiles);
    },
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
    },
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
        isDragActive
          ? "border-indigo-600 bg-indigo-50"
          : "border-slate-300 hover:border-slate-400"
      )}
    >
      <input {...getInputProps()} />
      <Upload className="h-8 w-8 mx-auto text-slate-400 mb-2" />
      {isDragActive ? (
        <p className="text-indigo-600 font-medium">Drop the image here</p>
      ) : (
        <div>
          <p className="text-slate-900 font-medium">
            Drag and drop an image here
          </p>
          <p className="text-slate-500 text-sm">or click to select a file</p>
        </div>
      )}
    </div>
  );
}
