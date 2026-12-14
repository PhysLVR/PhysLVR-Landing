import type { Metadata } from "next";
import { BlogView } from "@/components/views/blog-view";
import { listPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description: "Notes on building, designing and thinking — in Persian and English.",
};

export default function Page() {
  const posts = listPosts();
  return <BlogView posts={posts} />;
}
