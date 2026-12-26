import { ClayMain } from "@/components/ui/clay-main";
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ArrowLeft, User, CalendarDays } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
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
        <div className="min-h-screen max-md:bg-gradient-to-br max-md:from-background max-md:to-secondary/30 md:bg-neo-base pt-28 px-4 max-md:px-5 max-md:pt-[4.5rem]">
          <div className="mx-auto max-w-[78rem] max-md:text-center">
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
        <div className="min-h-screen max-md:bg-gradient-to-br max-md:from-background max-md:to-secondary/30 md:bg-neo-base pt-28 px-4 max-md:px-5 max-md:pt-[4.5rem]">
          <div className="mx-auto max-w-[78rem] max-md:text-center">
            <div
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
            </div>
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
    <ClayMain className="min-h-screen max-md:bg-gradient-to-br max-md:from-background max-md:to-secondary/30 md:bg-neo-base px-4 pb-16 pt-28 max-md:px-5 max-md:pt-16 max-md:pb-9">
      <div
        className="mx-auto max-w-[78rem]"
      >
        {/* Desktop: title and details stay beside the text. Phones: one column, no card. */}
        <article className="lg:grid lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] lg:items-start lg:gap-12">
          <header className="lg:sticky lg:top-28">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 min-h-11 text-primary-dark font-semibold hover:underline mb-1 text-[0.95rem] md:mb-3 rounded-md focus-visible:outline-none focus-visible:shadow-neo-focus"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </Link>
            <h1 className="text-2xl leading-tight font-bold text-foreground mb-2 md:mb-4 md:text-4xl md:leading-[1.15] md:tracking-tight md:text-tone-ink [overflow-wrap:anywhere]">
              {blog.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground max-md:mb-4 max-md:border-b max-md:border-border max-md:pb-3 md:text-base">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" aria-hidden="true" />
                {blog.author}
              </div>
              <div className="flex items-center gap-2">
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
                {new Date(blog.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </div>
            </div>
          </header>

          <div className="md:rounded-neo-card md:p-10 md:neo-surface md:max-lg:mt-7 lg:p-12">
            {blog.coverImageUrl && (
              <img
                src={blog.coverImageUrl}
                alt={blog.title}
                className="mb-4 max-h-[400px] w-full rounded-neo-btn object-cover max-md:shadow-md md:mb-8"
              />
            )}

            <div
              className="blog-content max-w-[42rem] text-foreground leading-relaxed md:text-[1.0625rem] md:[&>*:first-child]:mt-0 md:[&>*:last-child]:mb-0 max-md:[&_h1]:!text-xl max-md:[&_h2]:!text-lg max-md:[&_h3]:!text-base max-md:[&_li]:!leading-relaxed max-md:[&_p]:!mb-3 max-md:[&_p]:!leading-relaxed"
              dangerouslySetInnerHTML={{ __html: articleHtml(blog.content) }}
            />
          </div>
        </article>
      </div>
    </ClayMain>
    <Footer />
    </>
  );
};

export default BlogPost;
