import React from "react";
import type { Metadata } from "next";
import PublicBoardClient from "./PublicBoardClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Generate dynamic SEO metadata tags for rich previews
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;

  return {
    title: "Sprint Board - WorkspaceFlow Public Share",
    description: "Inspect active sprints, task priorities, assignee details, and workflow timelines in read-only public share mode.",
    openGraph: {
      title: "Sprint Board - WorkspaceFlow Public Share",
      description: "Inspect active sprints, task priorities, assignee details, and workflow timelines in read-only public share mode.",
      type: "website",
      url: `https://workspaceflow.com/public/board/${id}`,
      images: [
        {
          url: "https://images.unsplash.com/photo-1611224885990-ab7363d1f2a9?auto=format&fit=crop&w=1200&q=80",
          width: 1200,
          height: 630,
          alt: "WorkspaceFlow Share Board Preview"
        }
      ],
      siteName: "WorkspaceFlow"
    },
    twitter: {
      card: "summary_large_image",
      title: "Sprint Board - WorkspaceFlow Public Share",
      description: "Inspect active sprints, task priorities, assignee details, and workflow timelines in read-only public share mode.",
      images: ["https://images.unsplash.com/photo-1611224885990-ab7363d1f2a9?auto=format&fit=crop&w=1200&q=80"]
    }
  };
}

export default async function PublicBoardPage({ params }: PageProps) {
  const { id } = await params;
  return <PublicBoardClient boardId={id} />;
}
