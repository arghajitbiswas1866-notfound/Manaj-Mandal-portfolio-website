-- Run once in the Supabase SQL Editor after verifying the named tables exist.
-- These policies are additive; existing policies are not dropped.
BEGIN;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY mm_profiles_admin_select
ON public.profiles AS PERMISSIVE
FOR SELECT TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_profiles_admin_update
ON public.profiles AS PERMISSIVE
FOR UPDATE TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_profiles_only_admin_select
ON public.profiles AS RESTRICTIVE
FOR SELECT TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_profiles_only_admin_update
ON public.profiles AS RESTRICTIVE
FOR UPDATE TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_news_public_published_select
ON public.news AS PERMISSIVE
FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY mm_news_admin_all
ON public.news AS PERMISSIVE
FOR ALL TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_news_published_select_gate
ON public.news AS RESTRICTIVE
FOR SELECT TO anon, authenticated
USING (
    status = 'published'
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_news_admin_insert_gate
ON public.news AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_news_admin_update_gate
ON public.news AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_news_admin_delete_gate
ON public.news AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_events_public_published_select
ON public.events AS PERMISSIVE
FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY mm_events_admin_all
ON public.events AS PERMISSIVE
FOR ALL TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_events_published_select_gate
ON public.events AS RESTRICTIVE
FOR SELECT TO anon, authenticated
USING (
    status = 'published'
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_events_admin_insert_gate
ON public.events AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_events_admin_update_gate
ON public.events AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_events_admin_delete_gate
ON public.events AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_resources_public_published_select
ON public.resources AS PERMISSIVE
FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY mm_resources_admin_all
ON public.resources AS PERMISSIVE
FOR ALL TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_resources_published_select_gate
ON public.resources AS RESTRICTIVE
FOR SELECT TO anon, authenticated
USING (
    status = 'published'
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_resources_admin_insert_gate
ON public.resources AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_resources_admin_update_gate
ON public.resources AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_resources_admin_delete_gate
ON public.resources AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_gallery_public_published_select
ON public.gallery AS PERMISSIVE
FOR SELECT TO anon, authenticated
USING (status = 'published');

CREATE POLICY mm_gallery_admin_all
ON public.gallery AS PERMISSIVE
FOR ALL TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_gallery_published_select_gate
ON public.gallery AS RESTRICTIVE
FOR SELECT TO anon, authenticated
USING (
    status = 'published'
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_gallery_admin_insert_gate
ON public.gallery AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_gallery_admin_update_gate
ON public.gallery AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_gallery_admin_delete_gate
ON public.gallery AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_contact_public_insert
ON public.contact_enquiries AS PERMISSIVE
FOR INSERT TO anon
WITH CHECK (true);

CREATE POLICY mm_contact_admin_all
ON public.contact_enquiries AS PERMISSIVE
FOR ALL TO authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_contact_admin_select_gate
ON public.contact_enquiries AS RESTRICTIVE
FOR SELECT TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_contact_insert_gate
ON public.contact_enquiries AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (
    auth.uid() IS NULL
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_contact_admin_update_gate
ON public.contact_enquiries AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid)
WITH CHECK (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_contact_admin_delete_gate
ON public.contact_enquiries AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid);

CREATE POLICY mm_website_media_admin_all
ON storage.objects AS PERMISSIVE
FOR ALL TO authenticated
USING (
    bucket_id IN ('website-media', 'website-resources')
    AND auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
)
WITH CHECK (
    bucket_id IN ('website-media', 'website-resources')
    AND auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_website_storage_insert_gate
ON storage.objects AS RESTRICTIVE
FOR INSERT TO anon, authenticated
WITH CHECK (
    bucket_id NOT IN ('website-media', 'website-resources')
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_website_storage_update_gate
ON storage.objects AS RESTRICTIVE
FOR UPDATE TO anon, authenticated
USING (
    bucket_id NOT IN ('website-media', 'website-resources')
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
)
WITH CHECK (
    bucket_id NOT IN ('website-media', 'website-resources')
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

CREATE POLICY mm_website_storage_delete_gate
ON storage.objects AS RESTRICTIVE
FOR DELETE TO anon, authenticated
USING (
    bucket_id NOT IN ('website-media', 'website-resources')
    OR auth.uid() = 'f5caca63-1130-4519-8da7-a04029df5321'::uuid
);

COMMIT;
