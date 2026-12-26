alter type public.document_processing_status add value if not exists 'needs_review';
alter type public.document_processing_status add value if not exists 'rejected';
alter type public.document_processing_status add value if not exists 'archived';
