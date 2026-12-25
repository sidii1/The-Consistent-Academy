import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { ArrowLeft, User, CalendarDays } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import DOMPurify from 'dompurify';
import { SEO } from "@/components/SEO";
import { htmlToText, parseSpaced } from "@/lib/htmlText";


/** Article HTML with spacing repaired, sanitised last so nothing added here bypasses DOMPurify. */
const articleHtml = (html: string): string => DOMPurify.sanitize(parseSpaced(html).innerHTML);

interface BlogPostData {
  id: string;
  title: string;
  content: string;
  author: string;
  coverImageUrl?: string;
  createdAt: string;
  status: string;
}

const BlogPost: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [blog, setBlog] = useState<BlogPostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, "blogs", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.status !== "approved") {
            setNotFound(true);
          } else {
            setBlog({
              id: docSnap.id,
              title: data.title,
              content: data.content,
              author: data.author,
              coverImageUrl: data.coverImageUrl,
              status: data.status,
              createdAt: data.createdAt
                ? data.createdAt.toDate().toISOString()
                : new Date().toISOString(),
            });
          }
        } else {
          setNotFound(true);
        }
      } catch (error) {
        console.error("Error fetching blog:", error);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-24 px-6 max-md:px-5 max-md:pt-[4.5rem] bg-gradient-to-br from-background to-secondary/30">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-muted-foreground">Loading blog post...</p>
          </div>
        </div>
      </>
    );
  }

  if (notFound || !blog) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-24 px-6 max-md:px-5 max-md:pt-[4.5rem] bg-gradient-to-br from-background to-secondary/30">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-3xl max-md:text-[1.625rem] font-bold text-foreground mb-4 max-md:mb-2">
                Blog not found
              </h1>
              <p className="text-muted-foreground mb-6 max-md:mb-3">
                This blog post doesn't exist or hasn't been approved yet.
              </p>
              <Link
                to="/blog"
                className="inline-flex items-center gap-2 max-md:min-h-11 text-primary font-semibold hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Blog
              </Link>
            </motion.div>
          </div>
        </div>
      </>
    );
  }

  const articleSchema = blog ? {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": blog.title,
    "author": {
      "@type": "Person",
      "name": blog.author
    },
    "datePublished": blog.createdAt,
    "image": blog.coverImageUrl || "https://www.theconsistentacademy.in/logo2.png",
    "publisher": {
      "@type": "Organization",
      "name": "The Consistent Academy",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.theconsistentacademy.in/logo2.png"
      }
    }
  } : undefined;

  const plainTextContent = blog ? htmlToText(blog.content).substring(0, 160).trim() : "";

  return (
    <>
    <SEO 
      title={`${blog.title} | The Consistent Academy`}
      description={plainTextContent}
      canonical={`/blog/${id}`}
      type="article"
      schema={articleSchema}
      image={blog.coverImageUrl}
    />
    <Navbar />
    <main className="min-h-screen pt-24 px-6 max-md:px-5 max-md:pt-16 max-md:pb-9 bg-gradient-to-br from-background to-secondary/30">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto"
      >
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 min-h-11 text-primary font-semibold hover:underline mb-8 max-md:mb-1 max-md:text-[0.95rem] rounded-md focus-visible:outline-none focus-visible:shadow-neo-focus"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>

        {/* Phones: no card around the article, so the text gets the full page width. */}
        <article className="bg-card p-12 rounded-3xl shadow-neu-xl max-md:rounded-none max-md:bg-transparent max-md:p-0 max-md:shadow-none">
          <h1 className="text-4xl max-md:text-2xl max-md:leading-tight font-bold text-foreground mb-4 max-md:mb-2">
            {blog.title}
          </h1>

          <div className="flex flex-wrap items-center gap-6 max-md:gap-x-5 max-md:gap-y-1 text-sm text-muted-foreground mb-8 max-md:mb-4 border-b border-border pb-6 max-md:pb-3">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4" />
              {blog.author}
            </div>
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              {new Date(blog.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </div>
          </div>

          {blog.coverImageUrl && (
            <img 
              src={blog.coverImageUrl} 
              alt={blog.title} 
              className="w-full rounded-2xl object-cover max-h-[400px] shadow-md mb-8 max-md:mb-4 max-md:rounded-neo-btn"
            />
          )}

          <div
            className="blog-content max-w-none text-foreground leading-relaxed max-md:[&_h1]:!text-xl max-md:[&_h2]:!text-lg max-md:[&_h3]:!text-base max-md:[&_li]:!leading-relaxed max-md:[&_p]:!mb-3 max-md:[&_p]:!leading-relaxed"
            dangerouslySetInnerHTML={{ __html: articleHtml(blog.content) }}
          />
        </article>
      </motion.div>
    </main>
    </>
  );
};

export default BlogPost;
