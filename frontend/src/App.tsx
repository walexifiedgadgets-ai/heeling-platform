import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import Auth from './Auth'
import { supabase } from './lib/supabase'

import {
  Activity, ArrowRight, ShieldCheck, HeartPulse, Stethoscope,
  Building2, Users, MessageCircle, LogOut, UserCircle2,
  LayoutDashboard, Settings, Save, Loader2, BriefcaseBusiness, Plus, Pencil, X, ArrowLeft, Search, Globe2, Home, Heart, Send, Clock3, Menu, CirclePlus
} from 'lucide-react'

interface ManagedIdentity {
  id: string
  owner_user_id: string
  identity_type: 'personal' | 'professional' | 'business' | 'organisation' | 'seller'
  display_name: string
  status: 'active' | 'draft' | 'pending_verification'
  description: string | null
  contact_email: string | null
  contact_phone: string | null
  website: string | null
  country: string | null
  location: string | null
  image_path: string | null
  is_public: boolean
  published_at: string | null
}

interface PublicIdentity {
  id: string
  identity_type: 'personal' | 'professional' | 'business' | 'organisation' | 'seller'
  display_name: string
  description: string | null
  website: string | null
  country: string | null
  location: string | null
  published_at: string | null
}

interface FeedPost {
  id: string
  author_id: string
  content: string
  created_at: string
  author: { full_name: string; username: string | null } | null
  feed_post_likes: { count: number }[]
  likedByMe?: boolean
  feed_post_comments: { count: number }[]
}

interface FeedComment {
  id: string
  post_id: string
  parent_comment_id: string | null
  author_id: string
  content: string
  created_at: string
  author: { full_name: string; username: string | null } | null
}

interface PublicMemberProfile {
  id: string
  full_name: string
  username: string | null
  bio: string | null
}

interface Profile {
  id: string
  full_name: string
  username: string | null
  phone_number: string | null
  country: string
  location: string | null
  bio: string | null
}

const emptyProfile = (id: string, name: string): Profile => ({
  id,
  full_name: name,
  username: null,
  phone_number: null,
  country: 'Nigeria',
  location: null,
  bio: null
})

function App() {
  const [authMode, setAuthMode] = useState<'signup' | 'signin' | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileLoading, setProfileLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [activeView, setActiveView] = useState<'home' | 'create-post' | 'overview' | 'profile' | 'identities' | 'identity-detail' | 'directory' | 'menu' | 'member-profile' | 'messages' | 'health-assistant' | 'connection-requests'>(() => {
    const savedView = window.localStorage.getItem('heeling-active-view')
    const restorableViews = ['home', 'create-post', 'overview', 'profile', 'identities', 'directory', 'menu', 'messages', 'health-assistant']
    return restorableViews.includes(savedView || '') ? savedView as 'home' | 'create-post' | 'overview' | 'profile' | 'identities' | 'directory' | 'menu' | 'messages' | 'health-assistant' : 'home'
  })
  const [identities, setIdentities] = useState<ManagedIdentity[]>([])
  const [identityName, setIdentityName] = useState('')
  const [identityType, setIdentityType] = useState<ManagedIdentity['identity_type']>('business')
  const [identityLoading, setIdentityLoading] = useState(false)
  const [identityError, setIdentityError] = useState('')
  const [identityMessage, setIdentityMessage] = useState('')
  const [editingIdentityId, setEditingIdentityId] = useState<string | null>(null)
  const [editingIdentityName, setEditingIdentityName] = useState('')
  const [identitySaving, setIdentitySaving] = useState(false)
  const [identityDetails, setIdentityDetails] = useState({ description: '', contact_email: '', contact_phone: '', website: '', country: 'Nigeria', location: '' })
  const [identityImageUrl, setIdentityImageUrl] = useState('')
  const [identityImageUploading, setIdentityImageUploading] = useState(false)
  const [selectedIdentityId, setSelectedIdentityId] = useState<string | null>(null)
  const [publicIdentities, setPublicIdentities] = useState<PublicIdentity[]>([])
  const [directoryLoading, setDirectoryLoading] = useState(false)
  const [directoryError, setDirectoryError] = useState('')
  const [directorySearch, setDirectorySearch] = useState('')
  const [directoryType, setDirectoryType] = useState('all')
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>([])
  const [statuses, setStatuses] = useState<any[]>([])
  const [statusDraft, setStatusDraft] = useState('')
  const [statusComposerOpen, setStatusComposerOpen] = useState(false)
  const [statusPosting, setStatusPosting] = useState(false)
  const [statusError, setStatusError] = useState('')
  const [selectedStatusId, setSelectedStatusId] = useState<string | null>(null)
  const [feedLoading, setFeedLoading] = useState(false)
  const [feedError, setFeedError] = useState('')
  const [postDraft, setPostDraft] = useState('')
  const [posting, setPosting] = useState(false)
  const [likingPostId, setLikingPostId] = useState<string | null>(null)
  const [commentsByPost, setCommentsByPost] = useState<Record<string, FeedComment[]>>({})
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [commentsOpenPostId, setCommentsOpenPostId] = useState<string | null>(null)
  const [commentsLoadingPostId, setCommentsLoadingPostId] = useState<string | null>(null)
  const [commentSubmittingPostId, setCommentSubmittingPostId] = useState<string | null>(null)
  const [replyingToCommentId, setReplyingToCommentId] = useState<string | null>(null)
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})
  const [selectedMemberProfile, setSelectedMemberProfile] = useState<PublicMemberProfile | null>(null)
  const [memberProfileLoading, setMemberProfileLoading] = useState(false)
  const [memberProfileError, setMemberProfileError] = useState('')
  const [memberConnection, setMemberConnection] = useState<any>(null)
  const [connectionBusy, setConnectionBusy] = useState(false)
  const [connectionRequests, setConnectionRequests] = useState<any[]>([])
  const [identityFollowIds, setIdentityFollowIds] = useState<string[]>([])
  const [relationshipBusyId, setRelationshipBusyId] = useState<string | null>(null)
  const [relationshipError, setRelationshipError] = useState('')
  const [conversations, setConversations] = useState<any[]>([])
  const [messages, setMessages] = useState<any[]>([])
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)
  const [messageDraft, setMessageDraft] = useState('')
  const [messageUsername, setMessageUsername] = useState('')
  const [messageError, setMessageError] = useState('')
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [messageSending, setMessageSending] = useState(false)
  const [startingMessage, setStartingMessage] = useState(false)
  const [messageTab, setMessageTab] = useState<'inbox' | 'requests'>('inbox')

  useEffect(() => {
    const transientViews = ['identity-detail', 'member-profile']
    if (!transientViews.includes(activeView)) {
      window.localStorage.setItem('heeling-active-view', activeView)
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [activeView])

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setCheckingSession(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setAuthMode(null)
      setCheckingSession(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!session?.user) {
      setProfile(null)
      return
    }

    let mounted = true
    const user = session.user
    const metadataName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || ''

    async function loadProfile() {
      setProfileLoading(true)
      setProfileError('')

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, username, phone_number, country, location, bio')
        .eq('id', user.id)
        .maybeSingle()

      if (!mounted) return

      if (error) {
        setProfileError(`Could not load your HEELING profile (database code: ${error.code || 'unknown'}): ${error.message}`)
        setProfile(emptyProfile(user.id, metadataName))
      } else if (data) {
        // Repair older accounts whose profile row exists but has no display name.
        if (!data.full_name?.trim() && metadataName) {
          const { data: repairedProfile, error: repairError } = await supabase
            .from('profiles')
            .update({ full_name: metadataName })
            .eq('id', user.id)
            .select('id, full_name, username, phone_number, country, location, bio')
            .maybeSingle()
          if (!mounted) return
          setProfile((!repairError && repairedProfile ? repairedProfile : { ...data, full_name: metadataName }) as Profile)
        } else {
          setProfile(data as Profile)
        }
      } else {
        const initialProfile = emptyProfile(user.id, metadataName)
        const { error: insertError } = await supabase.from('profiles').insert(initialProfile)
        if (!mounted) return
        if (insertError) {
          setProfileError(insertError.message)
          setProfile(initialProfile)
        } else {
          setProfile(initialProfile)
        }
      }

      setProfileLoading(false)
    }

    loadProfile()

    return () => {
      mounted = false
    }
  }, [session?.user.id])

  useEffect(() => {
    if (!session?.user) {
      setIdentities([])
      return
    }

    let mounted = true
    async function loadIdentities() {
      const { data, error } = await supabase
        .from('managed_identities')
        .select('id, owner_user_id, identity_type, display_name, status, description, contact_email, contact_phone, website, country, location, image_path, is_public, published_at')
        .order('created_at', { ascending: true })

      if (!mounted) return
      if (error) {
        setIdentityError(error.message)
      } else {
        setIdentities((data || []) as ManagedIdentity[])
        setIdentityError('')
      }
    }

    loadIdentities()
    return () => { mounted = false }
  }, [session?.user.id])


  useEffect(() => {
    if (!session?.user || activeView !== 'home') return
    const userId = session.user.id
    let mounted = true
    async function loadFeed() {
      setFeedLoading(true)
      setFeedError('')
      const { data, error } = await supabase.from('feed_posts')
        .select('id, author_id, content, created_at, author:profiles!feed_posts_author_id_fkey(full_name, username), feed_post_likes(count), feed_post_comments(count)')
        .eq('visibility', 'public').order('created_at', { ascending: false }).limit(50)
      if (!mounted) return
      if (error) setFeedError(error.message)
      else {
        const posts = (data || []) as unknown as FeedPost[]
        const { data: myLikes, error: likesError } = await supabase.from('feed_post_likes').select('post_id').eq('user_id', userId)
        if (likesError) setFeedError(likesError.message)
        const liked = new Set((myLikes || []).map((item: { post_id: string }) => item.post_id))
        setFeedPosts(posts.map(post => ({ ...post, likedByMe: liked.has(post.id) })))
      }
      setFeedLoading(false)
    }
    loadFeed()
    return () => { mounted = false }
  }, [session?.user.id, activeView])

  useEffect(() => {
    if (!session?.user || activeView !== 'messages') return
    let mounted = true
    async function loadStatuses() {
      setStatusError('')
      const { data, error } = await supabase.from('member_statuses')
        .select('id, author_id, content, created_at, expires_at')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
      if (!mounted) return
      if (error) {
        setStatusError(error.message)
      } else {
        const authorIds = [...new Set((data || []).map(item => item.author_id))]
        const { data: members, error: membersError } = authorIds.length
          ? await supabase.from('public_member_profiles').select('id, full_name, username').in('id', authorIds)
          : { data: [], error: null }
        if (!mounted) return
        if (membersError) setStatusError(membersError.message)
        else {
          const byId = new Map((members || []).map(member => [member.id, member]))
          setStatuses((data || []).map(item => ({ ...item, author: byId.get(item.author_id) || null })))
        }
      }
    }
    loadStatuses()
    return () => { mounted = false }
  }, [session?.user.id, activeView])

  async function publishStatus(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session?.user || !statusDraft.trim() || statusPosting) return
    setStatusPosting(true)
    setStatusError('')
    const { error } = await supabase.from('member_statuses').insert({ author_id: session.user.id, content: statusDraft.trim() })
    if (error) setStatusError(error.message)
    else {
      setStatusDraft('')
      setStatusComposerOpen(false)
      const { data, error: loadError } = await supabase.from('member_statuses').select('id, author_id, content, created_at, expires_at').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false })
      if (loadError) setStatusError(loadError.message)
      else {
        const authorIds = [...new Set((data || []).map(item => item.author_id))]
        const { data: members, error: membersError } = authorIds.length
          ? await supabase.from('public_member_profiles').select('id, full_name, username').in('id', authorIds)
          : { data: [], error: null }
        if (membersError) setStatusError(membersError.message)
        else {
          const byId = new Map((members || []).map(member => [member.id, member]))
          setStatuses((data || []).map(item => ({ ...item, author: byId.get(item.author_id) || null })))
        }
      }
    }
    setStatusPosting(false)
  }

  async function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session?.user || !postDraft.trim()) return
    setPosting(true)
    setFeedError('')
    const { error } = await supabase.from('feed_posts').insert({ author_id: session.user.id, content: postDraft.trim(), visibility: 'public' })
    if (error) setFeedError(error.message)
    else {
      setPostDraft('')
      setActiveView('home')
      const { data, error: refreshError } = await supabase.from('feed_posts')
        .select('id, author_id, content, created_at, author:profiles!feed_posts_author_id_fkey(full_name, username), feed_post_likes(count)')
        .eq('visibility', 'public').order('created_at', { ascending: false }).limit(50)
      if (refreshError) setFeedError(refreshError.message)
      else setFeedPosts((data || []).map((post: any) => ({ ...post, likedByMe: false })) as FeedPost[])
    }
    setPosting(false)
  }

  async function togglePostLike(post: FeedPost) {
    if (!session?.user || likingPostId) return
    setLikingPostId(post.id)
    setFeedError('')
    const { error } = post.likedByMe
      ? await supabase.from('feed_post_likes').delete().eq('post_id', post.id).eq('user_id', session.user.id)
      : await supabase.from('feed_post_likes').insert({ post_id: post.id, user_id: session.user.id })
    if (error) setFeedError(error.message)
    else setFeedPosts(current => current.map(item => item.id === post.id ? { ...item, likedByMe: !post.likedByMe, feed_post_likes: [{ count: Math.max(0, (item.feed_post_likes?.[0]?.count || 0) + (post.likedByMe ? -1 : 1)) }] } : item))
    setLikingPostId(null)
  }

  async function openMemberProfile(memberId: string) {
    if (memberId === session?.user.id) {
      setActiveView('profile')
      return
    }
    setMemberProfileLoading(true)
    setMemberProfileError('')
    setSelectedMemberProfile(null)
    setMemberConnection(null)
    setActiveView('member-profile')
    const { data, error } = await supabase
      .from('public_member_profiles')
      .select('id, full_name, username, bio')
      .eq('id', memberId)
      .maybeSingle()
    if (error) setMemberProfileError(error.message)
    else if (data) setSelectedMemberProfile(data as PublicMemberProfile)
    else setMemberProfileError('This member profile is not available.')
    const { data: connectionRows } = await supabase.from('member_connections')
      .select('id, requester_id, recipient_id, status')
      .or(`and(requester_id.eq.${session?.user.id},recipient_id.eq.${memberId}),and(requester_id.eq.${memberId},recipient_id.eq.${session?.user.id})`)
    setMemberConnection(connectionRows?.[0] || null)
    setMemberProfileLoading(false)
  }

  async function connectWithMember() {
    if (!session?.user || !selectedMemberProfile || connectionBusy) return
    setConnectionBusy(true)
    setMemberProfileError('')
    if (memberConnection?.status === 'pending' && memberConnection.recipient_id === session.user.id) {
      const { error } = await supabase.from('member_connections').update({ status: 'accepted', updated_at: new Date().toISOString() }).eq('id', memberConnection.id)
      if (error) setMemberProfileError(error.message)
      else setMemberConnection({ ...memberConnection, status: 'accepted' })
    } else if (!memberConnection) {
      const { data, error } = await supabase.from('member_connections').insert({
        requester_id: session.user.id, recipient_id: selectedMemberProfile.id
      }).select('id, requester_id, recipient_id, status').single()
      if (error) setMemberProfileError(error.message)
      else setMemberConnection(data)
    }
    setConnectionBusy(false)
  }

  async function loadConversations() {
    if (!session?.user) return
    setMessagesLoading(true)
    setMessageError('')
    const { data, error } = await supabase.from('direct_conversations')
      .select('id, requester_id, recipient_id, status, created_at')
      .or(`requester_id.eq.${session.user.id},recipient_id.eq.${session.user.id}`)
      .order('created_at', { ascending: false })
    if (error) {
      setMessageError(error.message)
      setConversations([])
      setMessagesLoading(false)
      return
    }
    const rows = data || []
    const otherIds = [...new Set(rows.map((row: any) => row.requester_id === session.user.id ? row.recipient_id : row.requester_id))]
    let profileMap: Record<string, any> = {}
    if (otherIds.length) {
      const { data: people } = await supabase.from('public_member_profiles')
        .select('id, full_name, username').in('id', otherIds)
      profileMap = Object.fromEntries((people || []).map((person: any) => [person.id, person]))
    }
    setConversations(rows.map((row: any) => {
      const otherId = row.requester_id === session.user.id ? row.recipient_id : row.requester_id
      return { ...row, other: profileMap[otherId] || { id: otherId, full_name: 'HEELING member' } }
    }))
    setMessagesLoading(false)
  }

  async function openConversation(conversationId: string) {
    setSelectedConversationId(conversationId)
    setMessageError('')
    const { data, error } = await supabase.from('direct_messages')
      .select('id, conversation_id, sender_id, content, created_at')
      .eq('conversation_id', conversationId).order('created_at', { ascending: true })
    if (error) setMessageError(error.message)
    else setMessages(data || [])
  }

  async function startConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!messageUsername.trim() || startingMessage) return
    setStartingMessage(true)
    setMessageError('')
    const username = messageUsername.trim().replace(/^@/, '')
    const { data: person, error: personError } = await supabase.from('public_member_profiles')
      .select('id, full_name, username').eq('username', username).maybeSingle()
    if (personError || !person) {
      setMessageError(personError?.message || 'No public member was found with that username.')
      setStartingMessage(false)
      return
    }
    const { data: conversationId, error } = await supabase.rpc('start_direct_conversation', { p_recipient_id: person.id })
    if (error) setMessageError(error.message)
    else {
      setMessageUsername('')
      await loadConversations()
      await openConversation(conversationId)
    }
    setStartingMessage(false)
  }

  async function acceptMessageRequest(conversationId: string) {
    const { error } = await supabase.rpc('accept_direct_conversation', { p_conversation_id: conversationId })
    if (error) setMessageError(error.message)
    else {
      await loadConversations()
      await openConversation(conversationId)
    }
  }

  async function sendDirectMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session?.user || !selectedConversationId || !messageDraft.trim() || messageSending) return
    setMessageSending(true)
    setMessageError('')
    const { error } = await supabase.from('direct_messages').insert({
      conversation_id: selectedConversationId,
      sender_id: session.user.id,
      content: messageDraft.trim()
    })
    if (error) setMessageError(error.message)
    else {
      setMessageDraft('')
      await openConversation(selectedConversationId)
      await loadConversations()
    }
    setMessageSending(false)
  }

  useEffect(() => {
    if (activeView === 'messages' && session?.user) loadConversations()
  }, [activeView, session?.user.id])

  async function loadPostComments(postId: string) {
    setCommentsOpenPostId(postId)
    setCommentsLoadingPostId(postId)
    const { data, error } = await supabase.from('feed_post_comments')
      .select('id, post_id, parent_comment_id, author_id, content, created_at, author:profiles!feed_post_comments_author_id_fkey(full_name, username)')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
    if (error) setFeedError(error.message)
    else setCommentsByPost(current => ({ ...current, [postId]: (data || []) as unknown as FeedComment[] }))
    setCommentsLoadingPostId(null)
  }

  async function submitPostComment(event: FormEvent<HTMLFormElement>, postId: string) {
    event.preventDefault()
    if (!session?.user) return
    const content = (commentDrafts[postId] || '').trim()
    if (!content || commentSubmittingPostId) return
    setCommentSubmittingPostId(postId)
    setFeedError('')
    const { error } = await supabase.from('feed_post_comments').insert({
      post_id: postId,
      author_id: session.user.id,
      content
    })
    if (error) setFeedError(error.message)
    else {
      setCommentDrafts(current => ({ ...current, [postId]: '' }))
      await loadPostComments(postId)
      setFeedPosts(current => current.map(post => post.id === postId
        ? { ...post, feed_post_comments: [{ count: (post.feed_post_comments?.[0]?.count || 0) + 1 }] }
        : post))
    }
    setCommentSubmittingPostId(null)
  }

  async function submitCommentReply(event: FormEvent<HTMLFormElement>, postId: string, parentCommentId: string) {
    event.preventDefault()
    if (!session?.user) return
    const content = (replyDrafts[parentCommentId] || '').trim()
    if (!content || commentSubmittingPostId) return
    setCommentSubmittingPostId(postId)
    setFeedError('')
    const { error } = await supabase.from('feed_post_comments').insert({
      post_id: postId,
      parent_comment_id: parentCommentId,
      author_id: session.user.id,
      content
    })
    if (error) setFeedError(error.message)
    else {
      setReplyDrafts(current => ({ ...current, [parentCommentId]: '' }))
      setReplyingToCommentId(null)
      await loadPostComments(postId)
      setFeedPosts(current => current.map(post => post.id === postId
        ? { ...post, feed_post_comments: [{ count: (post.feed_post_comments?.[0]?.count || 0) + 1 }] }
        : post))
    }
    setCommentSubmittingPostId(null)
  }

  useEffect(() => {
    if (activeView !== 'directory') return
    let mounted = true
    async function loadPublicDirectory() {
      setDirectoryLoading(true)
      setDirectoryError('')
      const { data, error } = await supabase
        .from('public_identity_profiles')
        .select('id, identity_type, display_name, description, website, country, location, published_at')
        .order('published_at', { ascending: false })
      if (!mounted) return
      if (error) setDirectoryError(`Could not load the public directory: ${error.message}`)
      else setPublicIdentities((data || []) as PublicIdentity[])
      setDirectoryLoading(false)
    }
    loadPublicDirectory()
    return () => { mounted = false }
  }, [activeView])

  useEffect(() => {
    if (!session?.user || activeView !== 'directory') return
    let mounted = true
    async function loadFollows() {
      const { data, error } = await supabase.from('identity_follows').select('identity_id')
      if (!mounted) return
      if (error) setRelationshipError(error.message)
      else setIdentityFollowIds((data || []).map((row: any) => row.identity_id))
    }
    loadFollows()
    return () => { mounted = false }
  }, [activeView, session?.user.id])

  useEffect(() => {
    if (!session?.user || activeView !== 'connection-requests') return
    let mounted = true
    async function loadRequests() {
      const { data, error } = await supabase.from('member_connections')
        .select('id, requester_id, recipient_id, status, created_at')
        .eq('recipient_id', session!.user.id).eq('status', 'pending')
        .order('created_at', { ascending: false })
      if (!mounted) return
      if (error) setRelationshipError(error.message)
      else {
        const ids = (data || []).map((row: any) => row.requester_id)
        const { data: people } = ids.length ? await supabase.from('public_member_profiles').select('id, full_name, username').in('id', ids) : { data: [] as any[] }
        const map = Object.fromEntries((people || []).map((p: any) => [p.id, p]))
        setConnectionRequests((data || []).map((row: any) => ({ ...row, person: map[row.requester_id] })))
      }
    }
    loadRequests()
    return () => { mounted = false }
  }, [activeView, session?.user.id])

  async function respondToConnectionRequest(id: string, status: 'accepted' | 'declined') {
    setRelationshipBusyId(id)
    setRelationshipError('')
    const { error } = await supabase.from('member_connections')
      .update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) setRelationshipError(error.message)
    else setConnectionRequests(rows => rows.filter(row => row.id !== id))
    setRelationshipBusyId(null)
  }

  async function toggleIdentityFollow(identityId: string) {
    if (!session?.user || relationshipBusyId) return
    setRelationshipBusyId(identityId)
    setRelationshipError('')
    const isFollowing = identityFollowIds.includes(identityId)
    const { error } = isFollowing
      ? await supabase.from('identity_follows').delete().eq('identity_id', identityId).eq('follower_user_id', session.user.id)
      : await supabase.from('identity_follows').insert({ identity_id: identityId, follower_user_id: session.user.id })
    if (error) setRelationshipError(error.message)
    else setIdentityFollowIds(ids => isFollowing ? ids.filter(id => id !== identityId) : [...ids, identityId])
    setRelationshipBusyId(null)
  }

  async function createIdentity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session?.user) return
    const name = identityName.trim()
    if (!name) {
      setIdentityError('Enter a name for this identity.')
      return
    }

    setIdentityLoading(true)
    setIdentityError('')
    setIdentityMessage('')

    const { data, error } = await supabase
      .from('managed_identities')
      .insert({
        owner_user_id: session.user.id,
        identity_type: identityType,
        display_name: name,
        status: 'draft'
      })
      .select('id, owner_user_id, identity_type, display_name, status, description, contact_email, contact_phone, website, country, location, image_path, is_public, published_at')
      .single()

    if (error) {
      setIdentityError(error.message)
    } else {
      setIdentities(current => [...current, data as ManagedIdentity])
      setIdentityName('')
      setIdentityMessage('Identity created as a draft. Verification and publishing will be added in a later phase.')
    }
    setIdentityLoading(false)
  }

  function beginEditIdentity(identity: ManagedIdentity) {
    setEditingIdentityId(identity.id)
    setEditingIdentityName(identity.display_name)
    setIdentityError('')
    setIdentityMessage('')
  }

  async function saveIdentityName(identity: ManagedIdentity) {
    const name = editingIdentityName.trim()
    if (!name) {
      setIdentityError('Identity name cannot be empty.')
      return
    }

    setIdentitySaving(true)
    setIdentityError('')
    setIdentityMessage('')
    const { data, error } = await supabase
      .from('managed_identities')
      .update({ display_name: name })
      .eq('id', identity.id)
      .eq('owner_user_id', session?.user.id)
      .select('id, owner_user_id, identity_type, display_name, status, description, contact_email, contact_phone, website, country, location, image_path, is_public, published_at')
      .single()

    if (error) {
      setIdentityError(error.message)
    } else {
      setIdentities(current => current.map(item => item.id === identity.id ? data as ManagedIdentity : item))
      setEditingIdentityId(null)
      setEditingIdentityName('')
      setIdentityMessage('Identity details updated.')
    }
    setIdentitySaving(false)
  }

  async function setIdentityVisibility(identity: ManagedIdentity, publish: boolean) {
    if (!session?.user) return
    if (publish && !identity.description?.trim()) {
      setIdentityError('Add a short description before publishing this identity.')
      return
    }
    setIdentitySaving(true)
    setIdentityError('')
    setIdentityMessage('')
    const { data, error } = await supabase.from('managed_identities')
      .update({ is_public: publish, published_at: publish ? new Date().toISOString() : null })
      .eq('id', identity.id)
      .eq('owner_user_id', session.user.id)
      .select('id, owner_user_id, identity_type, display_name, status, description, contact_email, contact_phone, website, country, location, image_path, is_public, published_at')
      .single()
    if (error) setIdentityError(error.message)
    else {
      setIdentities(current => current.map(item => item.id === identity.id ? data as ManagedIdentity : item))
      setIdentityMessage(publish ? 'Identity published. Only approved public profile fields are exposed.' : 'Identity is now private.')
    }
    setIdentitySaving(false)
  }

  async function saveIdentityDetails(event: FormEvent<HTMLFormElement>, identity: ManagedIdentity) {
    event.preventDefault()
    setIdentitySaving(true)
    setIdentityError('')
    setIdentityMessage('')
    const payload = {
      description: identityDetails.description.trim() || null,
      contact_email: identityDetails.contact_email.trim() || null,
      contact_phone: identityDetails.contact_phone.trim() || null,
      website: identityDetails.website.trim() || null,
      country: identityDetails.country.trim() || null,
      location: identityDetails.location.trim() || null
    }
    const { data, error } = await supabase.from('managed_identities').update(payload)
      .eq('id', identity.id).eq('owner_user_id', session?.user.id)
      .select('id, owner_user_id, identity_type, display_name, status, description, contact_email, contact_phone, website, country, location, image_path, is_public, published_at').single()
    if (error) setIdentityError(error.message)
    else {
      setIdentities(current => current.map(item => item.id === identity.id ? data as ManagedIdentity : item))
      setIdentityMessage('Identity profile details saved.')
    }
    setIdentitySaving(false)
  }

  async function uploadIdentityImage(file: File, identity: ManagedIdentity) {
    if (!session?.user) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setIdentityError('Choose a JPG, PNG or WebP image.'); return }
    if (file.size > 5 * 1024 * 1024) { setIdentityError('Image must be 5 MB or smaller.'); return }
    setIdentityImageUploading(true)
    setIdentityError('')
    setIdentityMessage('')
    const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${session.user.id}/${identity.id}/profile-${Date.now()}.${extension}`
    const { error: uploadError } = await supabase.storage.from('identity-assets').upload(path, file, { contentType: file.type })
    if (uploadError) { setIdentityError(uploadError.message); setIdentityImageUploading(false); return }
    const { data, error } = await supabase.from('managed_identities').update({ image_path: path })
      .eq('id', identity.id).eq('owner_user_id', session.user.id)
      .select('id, owner_user_id, identity_type, display_name, status, description, contact_email, contact_phone, website, country, location, image_path, is_public, published_at').single()
    if (error) setIdentityError(error.message)
    else {
      setIdentities(current => current.map(item => item.id === identity.id ? data as ManagedIdentity : item))
      const signed = await supabase.storage.from('identity-assets').createSignedUrl(path, 3600)
      setIdentityImageUrl(signed.data?.signedUrl || '')
      setIdentityMessage('Identity image uploaded successfully.')
    }
    setIdentityImageUploading(false)
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session?.user || !profile) return

    setSaving(true)
    setProfileError('')
    setProfileMessage('')

    const username = profile.username?.trim().replace(/^@/, '') || null
    const payload = {
      id: session.user.id,
      full_name: profile.full_name.trim(),
      username,
      phone_number: profile.phone_number?.trim() || null,
      country: profile.country.trim() || 'Nigeria',
      location: profile.location?.trim() || null,
      bio: profile.bio?.trim() || null
    }

    if (!payload.full_name) {
      setProfileError('Please enter your full name.')
      setSaving(false)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select('id, full_name, username, phone_number, country, location, bio')
      .single()

    if (error) {
      setProfileError(
        error.code === '23505'
          ? 'That username is already taken. Please choose another.'
          : error.message
      )
    } else {
      setProfile(data as Profile)
      setProfileMessage('Your profile has been saved.')
    }

    setSaving(false)
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) setProfileError(error.message)
    else {
      setSession(null)
      setActiveView('overview')
    }
  }

  if (checkingSession) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">Loading HEELING...</div>
  }

  if (session) {
    const displayName = profile?.full_name || session.user.email?.split('@')[0] || 'Member'

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="sticky top-0 z-40 bg-white border-b border-slate-100 px-5 py-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 text-white p-2 rounded-xl"><Activity size={23} /></div>
              <span className="text-2xl font-bold tracking-tight text-teal-700">HEELING</span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => { setActiveView('messages'); setSelectedConversationId(null) }} aria-label="Open messages" className={`relative rounded-xl p-2.5 ${activeView === 'messages' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}><MessageCircle size={22} /><span className="sr-only">Messages</span></button>
              <button onClick={signOut} aria-label="Sign out" className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"><LogOut size={17} /></button>
            </div>
          </div>
        </header>

        <div className="max-w-6xl mx-auto px-5 py-8 pb-28 md:pb-8">
          <nav className="hidden md:flex flex-col gap-4 mb-7" aria-label="Main navigation">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Community</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setActiveView('home')} className={'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ' + (activeView === 'home' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600')}><Home size={17} /> Home</button>
                <button onClick={() => setActiveView('directory')} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${activeView === 'directory' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}><Globe2 size={17} /> Public directory</button>
                <button onClick={() => { setActiveView('messages'); setSelectedConversationId(null) }} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${activeView === 'messages' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}><MessageCircle size={17} /> Messages</button>
                <button onClick={() => setActiveView('create-post')} className={'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ' + (activeView === 'create-post' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600')}><Plus size={17} /> Create post</button>
              </div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Your account</p>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => setActiveView('overview')} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${activeView === 'overview' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}><LayoutDashboard size={17} /> Overview</button>
                <button onClick={() => setActiveView('identities')} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${activeView === 'identities' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}><BriefcaseBusiness size={17} /> My identities</button>
                <button onClick={() => setActiveView('profile')} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${activeView === 'profile' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}><Settings size={17} /> Personal profile</button>
              </div>
            </div>
          </nav>

          <nav className="md:hidden fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]" aria-label="Mobile navigation">
            <div className="mx-auto grid max-w-lg grid-cols-4 gap-1">
              <button onClick={() => setActiveView('home')} className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold ${activeView === 'home' ? 'text-blue-700' : 'text-slate-500'}`}><Home size={20} />Home</button>
              <button onClick={() => setActiveView('directory')} className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold ${activeView === 'directory' ? 'text-blue-700' : 'text-slate-500'}`}><Globe2 size={20} />Discover</button>
              <button onClick={() => setActiveView('health-assistant')} className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold ${activeView === 'health-assistant' ? 'text-blue-700' : 'text-slate-500'}`}><HeartPulse size={20} />Health</button>
              <button onClick={() => setActiveView('menu')} className={`flex flex-col items-center justify-center gap-1 rounded-xl py-2 text-xs font-semibold ${activeView === 'menu' || ['overview', 'identities', 'profile'].includes(activeView) ? 'text-blue-700' : 'text-slate-500'}`}><Menu size={20} />Menu</button>
            </div>
          </nav>

          {profileError && <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{profileError}</div>}
          {profileLoading && <div className="mb-5 flex items-center gap-2 text-sm text-slate-500"><Loader2 size={17} className="animate-spin" /> Loading your profile...</div>}


          {activeView === 'menu' && (
            <section className="max-w-3xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700"><Menu size={25} /></div>
                <div><p className="text-sm font-semibold text-teal-700">HEELING NAVIGATION</p><h1 className="text-3xl font-bold">Menu</h1><p className="mt-1 text-sm text-slate-500">Explore your account and the HEELING community.</p></div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Your account</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button onClick={() => setActiveView('overview')} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><LayoutDashboard className="text-teal-700" />Overview</button>
                  <button onClick={() => setActiveView('profile')} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><UserCircle2 className="text-teal-700" />Personal profile</button>
                  <button onClick={() => setActiveView('identities')} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><BriefcaseBusiness className="text-teal-700" />My identities</button>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Community</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button onClick={() => setActiveView('home')} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><Home className="text-teal-700" />Home feed</button>
                  <button onClick={() => setActiveView('create-post')} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><Plus className="text-teal-700" />Create post</button>
                  <button onClick={() => setActiveView('directory')} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><Globe2 className="text-teal-700" />Public directory</button>
                  <button onClick={() => { setActiveView('messages'); setSelectedConversationId(null) }} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><MessageCircle className="text-teal-700" />Messages</button>
                  <button onClick={() => { setRelationshipError(''); setActiveView('connection-requests') }} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-left font-semibold hover:bg-teal-50"><Users className="text-teal-700" />Connection requests</button>
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Healthcare services</h2>
                <button onClick={() => setActiveView('health-assistant')} className="flex w-full items-center gap-3 rounded-xl bg-teal-50 p-4 text-left hover:bg-teal-100">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-teal-700"><HeartPulse size={23} /></div>
                  <div className="min-w-0 flex-1"><p className="font-semibold text-slate-900">Health Assistant</p><p className="mt-1 text-sm text-slate-500">Explore clear, general health information and prepare for care.</p></div>
                  <ArrowRight className="text-teal-700" size={19} />
                </button>
                <p className="mt-3 text-xs text-slate-400">Appointments, marketplace and health wallet are planned for later phases.</p>
              </div>
            </section>
          )}

          {activeView === 'health-assistant' && (
            <section className="mx-auto max-w-4xl space-y-6">
              <button type="button" onClick={() => setActiveView('menu')} className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700"><ArrowLeft size={17} /> Back to Menu</button>
              <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-blue-700 p-6 text-white md:p-9">
                <div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><HeartPulse size={27} /></div><span className="text-sm font-semibold text-blue-100">HEELING HEALTH INFORMATION</span></div>
                <h1 className="mt-5 text-3xl font-bold md:text-4xl">Health Assistant</h1>
                <p className="mt-3 max-w-2xl text-blue-50">A guided space to understand general health information and prepare for conversations with qualified healthcare professionals.</p>
                <span className="mt-5 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">Early access · Information only</span>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2 font-semibold text-amber-900"><ShieldCheck size={18} /> Important health notice</div>
                <p className="mt-2 text-sm leading-relaxed text-amber-900">This early version provides general educational guidance only. It does not diagnose conditions, interpret personal test results, recommend a personal treatment, or replace a healthcare professional. If you feel seriously unwell or need urgent help, contact local emergency services or a qualified healthcare professional.</p>
              </div>
              <div>
                <h2 className="text-xl font-bold">Explore health topics</h2>
                <p className="mt-1 text-sm text-slate-500">Choose a topic to see what this assistant is designed to help with.</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {[
                    { title: 'Understanding symptoms', description: 'Learn general meanings of common symptoms and what information a clinician may ask about.', icon: Activity, detail: 'Symptoms can have many possible causes. A healthcare professional considers how they started, how long they have lasted, other symptoms, medical history and an examination. Keep a simple note of what you notice and when it happens, and share it with a qualified professional. Do not rely on an online tool to decide what condition you have.' },
                    { title: 'Understanding test results', description: 'Learn what common terms and sections on laboratory reports mean.', icon: Search, detail: 'Laboratory reports often include a test name, result, unit and reference range. Reference ranges can differ between laboratories and do not tell the whole story on their own. A qualified healthcare professional should interpret your result in context. This early version does not review uploaded reports or personal medical results.' },
                    { title: 'Medication information', description: 'Understand common medicine-label terms and why professional guidance matters.', icon: HeartPulse, detail: 'Medicine labels may include the medicine name, strength, directions, warnings, expiry date and storage instructions. Follow the instructions provided by your licensed healthcare professional and the official label. Ask a pharmacist or clinician if anything is unclear. Do not start, stop or change a medicine based on this page.' },
                    { title: 'Preparing for an appointment', description: 'Organise questions and information to discuss with a healthcare professional.', icon: Stethoscope, detail: 'Before an appointment, consider writing down your main concern, when it began, questions you want answered, medicines you already take and any relevant reports to bring. Share information directly with your healthcare professional through an appropriate private channel.' }
                  ].map(topic => {
                    const Icon = topic.icon
                    return <article key={topic.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Icon size={22} /></div>
                      <h3 className="mt-4 font-bold">{topic.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-500">{topic.description}</p>
                      <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{topic.detail}</p>
                    </article>
                  })}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-bold">Privacy reminder</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">Do not enter names, contact details, medical records, test results or other sensitive personal health information into this early-access page. No health conversation is being sent to an AI service or saved by this feature.</p>
              </div>
            </section>
          )}

          {activeView === 'connection-requests' && (
            <section className="mx-auto max-w-3xl space-y-5">
              <button type="button" onClick={() => setActiveView('menu')} className="text-sm font-semibold text-blue-700">← Back to Menu</button>
              <div><h1 className="text-2xl font-bold">Connection requests</h1><p className="mt-1 text-sm text-slate-500">Accept a request to become connected. Declining does not notify the sender.</p></div>
              {relationshipError && <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{relationshipError}</div>}
              {connectionRequests.length ? connectionRequests.map(request => <article key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div><p className="font-semibold">{request.person?.full_name || 'HEELING member'}</p>{request.person?.username && <p className="text-xs text-slate-500">@{request.person.username}</p>}</div>
                <div className="flex gap-2"><button type="button" disabled={relationshipBusyId === request.id} onClick={() => respondToConnectionRequest(request.id, 'accepted')} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">Accept</button><button type="button" disabled={relationshipBusyId === request.id} onClick={() => respondToConnectionRequest(request.id, 'declined')} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600">Decline</button></div>
              </article>) : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">You have no pending connection requests.</div>}
            </section>
          )}

          {activeView === 'messages' && (
            <section className="mx-auto max-w-5xl space-y-5">
              <div><p className="text-sm font-semibold text-teal-700">PRIVATE COMMUNICATION</p><h1 className="mt-1 text-3xl font-bold">Messages</h1><p className="mt-2 text-sm text-slate-500">Your member statuses and private conversations in one place.</p></div>
              <section className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="mb-3 flex items-center justify-between gap-3"><div><h2 className="font-bold">Status</h2><p className="text-xs text-slate-400">Updates from your connections · expires after 24 hours</p></div><button type="button" onClick={() => setStatusComposerOpen(value => !value)} className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white"><CirclePlus size={16}/> Add status</button></div>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  <button type="button" onClick={() => setStatusComposerOpen(value => !value)} className="flex w-24 shrink-0 flex-col items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white"><CirclePlus size={25}/></span><span className="text-xs font-semibold text-blue-700">My status</span></button>
                  {statuses.map(status => <button type="button" key={status.id} onClick={() => setSelectedStatusId(status.id)} className="flex w-24 shrink-0 flex-col items-center gap-2 rounded-xl border border-slate-200 p-3 text-center"><span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-blue-500 bg-blue-50 text-blue-700"><UserCircle2 size={27}/></span><span className="w-full truncate text-xs font-semibold">{status.author?.full_name?.trim() || status.author?.username || 'HEELING member'}</span><span className="text-[10px] text-slate-400">Status</span></button>)}
                </div>
                {statusComposerOpen && <form onSubmit={publishStatus} className="mt-3 space-y-2 border-t border-slate-100 pt-3"><textarea value={statusDraft} onChange={event => setStatusDraft(event.target.value)} maxLength={500} rows={3} placeholder="Share a quick status update..." className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"/><div className="flex items-center justify-between"><span className="text-xs text-slate-400">{statusDraft.length}/500</span><button type="submit" disabled={statusPosting || !statusDraft.trim()} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{statusPosting ? 'Publishing...' : 'Share status'}</button></div></form>}
                {statusError && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-700">{statusError}</p>}
              </section>
              {selectedStatusId && (() => { const item = statuses.find(status => status.id === selectedStatusId); return item ? <div role="dialog" aria-modal="true" className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-5" onClick={() => setSelectedStatusId(null)}><div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={event => event.stopPropagation()}><div className="flex items-center justify-between gap-3"><div><p className="font-bold">{item.author?.full_name?.trim() || item.author?.username || 'HEELING member'}</p><p className="text-xs text-slate-400">{new Date(item.created_at).toLocaleString()}</p></div><button type="button" onClick={() => setSelectedStatusId(null)} aria-label="Close status" className="rounded-full p-2 text-slate-500 hover:bg-slate-100"><X size={20}/></button></div><p className="my-12 whitespace-pre-wrap break-words text-center text-xl leading-relaxed text-slate-800">{item.content}</p><p className="text-center text-xs text-slate-400">Status · disappears after 24 hours</p></div></div> : null })()}
              <form onSubmit={startConversation} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
                <input value={messageUsername} onChange={event => setMessageUsername(event.target.value)} placeholder="Enter a member's username" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500" />
                <button type="submit" disabled={startingMessage || !messageUsername.trim()} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{startingMessage ? 'Starting...' : 'New message'}</button>
              </form>
              {messageError && <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{messageError}</div>}
              <div className="grid gap-4 md:grid-cols-[minmax(220px,0.85fr)_minmax(0,1.5fr)]">
                <aside className="rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="mb-3 grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setMessageTab('inbox')} className={`rounded-lg px-3 py-2 text-sm font-semibold ${messageTab === 'inbox' ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-600'}`}>Inbox</button>
                    <button type="button" onClick={() => setMessageTab('requests')} className={`rounded-lg px-3 py-2 text-sm font-semibold ${messageTab === 'requests' ? 'bg-blue-600 text-white' : 'bg-slate-50 text-slate-600'}`}>Requests</button>
                  </div>
                  <div className="space-y-2">
                    {messagesLoading ? <p className="p-3 text-sm text-slate-400">Loading conversations...</p> : conversations.filter(item => messageTab === 'requests' ? item.status === 'pending' && item.recipient_id === session?.user.id : item.status === 'accepted' || (item.requester_id === session?.user.id && item.status === 'pending')).map(item => (
                      <button key={item.id} type="button" onClick={() => openConversation(item.id)} className={`w-full rounded-xl p-3 text-left ${selectedConversationId === item.id ? 'bg-teal-50' : 'bg-slate-50 hover:bg-slate-100'}`}>
                        <p className="text-sm font-semibold">{item.other?.full_name || 'HEELING member'}</p>
                        <p className="mt-1 text-xs text-slate-400">{item.status === 'pending' ? 'Message request' : 'Conversation'}</p>
                      </button>
                    ))}
                    {!messagesLoading && !conversations.some(item => messageTab === 'requests' ? item.status === 'pending' && item.recipient_id === session?.user.id : item.status === 'accepted' || (item.requester_id === session?.user.id && item.status === 'pending')) && <p className="p-3 text-sm text-slate-400">{messageTab === 'requests' ? 'No message requests.' : 'No conversations yet.'}</p>}
                  </div>
                </aside>
                <div className="flex min-h-[420px] flex-col rounded-2xl border border-slate-200 bg-white p-4">
                  {selectedConversationId ? (() => {
                    const conversation = conversations.find(item => item.id === selectedConversationId)
                    const incomingPending = conversation?.status === 'pending' && conversation?.recipient_id === session?.user.id
                    return <><div className="border-b border-slate-100 pb-3"><h2 className="font-bold">{conversation?.other?.full_name || 'Conversation'}</h2><p className="text-xs text-slate-400">{incomingPending ? 'Message request — accept to reply' : conversation?.status === 'pending' ? 'Waiting for the member to accept your request' : 'Private conversation'}</p></div>
                      <div className="flex-1 space-y-3 overflow-y-auto py-4">
                        {messages.map(message => <div key={message.id} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${message.sender_id === session?.user.id ? 'ml-auto bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'}`}><p className="whitespace-pre-wrap break-words">{message.content}</p><p className={`mt-1 text-[10px] ${message.sender_id === session?.user.id ? 'text-blue-100' : 'text-slate-400'}`}>{new Date(message.created_at).toLocaleString()}</p></div>)}
                      </div>
                      {incomingPending ? <button type="button" onClick={() => acceptMessageRequest(selectedConversationId)} className="rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white">Accept message request</button> : conversation?.status === 'pending' ? <p className="border-t border-slate-100 pt-3 text-sm text-slate-400">Your request has been sent. You can send another message after it is accepted.</p> : <form onSubmit={sendDirectMessage} className="flex gap-2 border-t border-slate-100 pt-3"><input value={messageDraft} onChange={event => setMessageDraft(event.target.value)} maxLength={2000} placeholder="Write a message..." className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500" /><button type="submit" disabled={messageSending || !messageDraft.trim()} className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{messageSending ? 'Sending...' : 'Send'}</button></form>}
                    </>
                  })() : <div className="flex flex-1 items-center justify-center text-center text-sm text-slate-400">Choose a conversation or start a new message.</div>}
                </div>
              </div>
              <p className="text-xs text-slate-400">Messages are visible only to conversation participants. Avoid sharing private medical records here; clinical communication features require additional safeguards.</p>
            </section>
          )}

          {activeView === 'home' && (
            <section className="max-w-3xl mx-auto space-y-6">
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-sm font-semibold text-blue-700">HEELING COMMUNITY</p><h1 className="text-2xl font-bold mt-1">Home</h1></div>
                <button type="button" onClick={() => setActiveView('create-post')} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600">Create post</button>
              </div>

              <button type="button" onClick={() => setActiveView('create-post')} className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700"><UserCircle2 size={25} /></div><span className="flex-1 rounded-full bg-slate-50 px-4 py-3 text-sm text-slate-500">What's on your mind?</span><Plus size={20} className="text-blue-600" /></button>

              {feedError && <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{feedError}</div>}

              {feedLoading ? (
                <div className="flex items-center gap-2 text-slate-500"><Loader2 size={18} className="animate-spin" /> Loading community updates...</div>
              ) : feedPosts.length ? (
                <div className="space-y-4">
                  {feedPosts.map(post => (
                    <article key={post.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-bold">{post.author?.full_name?.trim() || (post.author_id === session?.user.id ? displayName : post.author?.username) || 'HEELING member'}</h2>
                          {post.author?.username && <p className="text-xs text-slate-500">@{post.author.username}</p>}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400"><Clock3 size={13} />{new Date(post.created_at).toLocaleString()}</span>
                      </div>
                      <p className="mt-4 whitespace-pre-wrap break-words leading-relaxed text-slate-700">{post.content}</p>

                      <div className="mt-5 border-t border-slate-100 pt-3 flex flex-wrap gap-2">
                        <button type="button" disabled={likingPostId === post.id} onClick={() => togglePostLike(post)} className={'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ' + (post.likedByMe ? 'bg-teal-50 text-teal-700' : 'text-slate-500 hover:bg-slate-50')}>
                          <Heart size={17} fill={post.likedByMe ? 'currentColor' : 'none'} />{post.likedByMe ? 'Liked' : 'Like'} · {post.feed_post_likes?.[0]?.count || 0}
                        </button>
                        <button type="button" onClick={() => commentsOpenPostId === post.id ? setCommentsOpenPostId(null) : loadPostComments(post.id)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-50">
                          <MessageCircle size={17} />Comments · {post.feed_post_comments?.[0]?.count || 0}
                        </button>
                      </div>

                      {commentsOpenPostId === post.id && (
                        <div className="mt-3 border-t border-slate-100 pt-4 space-y-3">
                          <h3 className="text-sm font-bold">Comments</h3>
                          {commentsLoadingPostId === post.id ? (
                            <p className="text-sm text-slate-400">Loading comments...</p>
                          ) : (commentsByPost[post.id] || []).length ? (
                            <div className="space-y-3">
                              {(commentsByPost[post.id] || []).filter(comment => !comment.parent_comment_id).map(comment => (
                                <div key={comment.id} className="rounded-xl bg-slate-50 p-3">
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => openMemberProfile(comment.author_id)}
                                      className="cursor-pointer rounded-md text-sm font-semibold text-teal-700 underline decoration-blue-200 underline-offset-2 hover:text-blue-900 hover:decoration-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:scale-[0.98] text-left"
                                      aria-label={`Open ${comment.author?.full_name || 'member'} profile`}
                                      title="Open profile"
                                    >
                                      {comment.author?.full_name || 'HEELING member'}
                                    </button>
                                    {comment.author?.username && <span className="text-xs text-slate-400">@{comment.author.username}</span>}
                                  </div>
                                  <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{comment.content}</p>
                                  <p className="mt-1 text-[11px] text-slate-400">{new Date(comment.created_at).toLocaleString()}</p>

                                  <button type="button" onClick={() => setReplyingToCommentId(replyingToCommentId === comment.id ? null : comment.id)} className="mt-2 text-xs font-semibold text-teal-700">
                                    Reply
                                  </button>
                                  {replyingToCommentId === comment.id && (
                                    <form onSubmit={event => submitCommentReply(event, post.id, comment.id)} className="mt-2 flex gap-2">
                                      <input
                                        value={replyDrafts[comment.id] || ''}
                                        onChange={event => setReplyDrafts(current => ({ ...current, [comment.id]: event.target.value }))}
                                        maxLength={1000}
                                        placeholder="Write a reply..."
                                        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
                                      />
                                      <button type="submit" disabled={commentSubmittingPostId === post.id || !(replyDrafts[comment.id] || '').trim()} className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">
                                        {commentSubmittingPostId === post.id ? 'Sending...' : 'Reply'}
                                      </button>
                                    </form>
                                  )}

                                  {(commentsByPost[post.id] || []).filter(reply => reply.parent_comment_id === comment.id).map(reply => (
                                    <div key={reply.id} className="ml-5 mt-3 rounded-xl border-l-2 border-blue-200 bg-white p-3">
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => openMemberProfile(reply.author_id)}
                                          className="cursor-pointer rounded-md text-sm font-semibold text-teal-700 underline decoration-blue-200 underline-offset-2 hover:text-blue-900 hover:decoration-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:scale-[0.98] text-left"
                                          aria-label={`Open ${reply.author?.full_name || 'member'} profile`}
                                          title="Open profile"
                                        >
                                          {reply.author?.full_name || 'HEELING member'}
                                        </button>
                                        {reply.author?.username && <span className="text-xs text-slate-400">@{reply.author.username}</span>}
                                      </div>
                                      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-700">{reply.content}</p>
                                      <p className="mt-1 text-[11px] text-slate-400">{new Date(reply.created_at).toLocaleString()}</p>
                                    </div>
                                  ))}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-slate-400">No comments yet. Start the conversation.</p>
                          )}

                          <form onSubmit={event => submitPostComment(event, post.id)} className="flex gap-2">
                            <input
                              value={commentDrafts[post.id] || ''}
                              onChange={event => setCommentDrafts(current => ({ ...current, [post.id]: event.target.value }))}
                              maxLength={1000}
                              placeholder="Write a comment..."
                              className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                            />
                            <button type="submit" disabled={commentSubmittingPostId === post.id || !(commentDrafts[post.id] || '').trim()} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                              {commentSubmittingPostId === post.id ? 'Sending...' : 'Comment'}
                            </button>
                          </form>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                  <MessageCircle size={32} className="mx-auto text-slate-300" />
                  <h2 className="mt-3 font-bold">Your feed is ready for its first post</h2>
                  <p className="mt-2 text-sm text-slate-500">When members publish public updates, they will appear here.</p>
                </div>
              )}
            </section>
          )}

          {activeView === 'create-post' && (
            <section className="max-w-3xl mx-auto space-y-5">
              <div><p className="text-sm font-semibold text-teal-700">HEELING COMMUNITY</p><h1 className="text-3xl font-bold mt-1">Create a post</h1><p className="text-slate-500 mt-2">Share an update with the HEELING community.</p></div>
              <form onSubmit={publishPost} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <label htmlFor="post-content" className="font-semibold">What would you like to share?</label>
                <textarea id="post-content" value={postDraft} onChange={event => setPostDraft(event.target.value)} maxLength={2000} rows={7} placeholder="Write a healthcare idea, question or community update..." className="w-full resize-y rounded-xl border border-slate-200 p-4 outline-none focus:border-blue-500" />
                <div className="flex items-center justify-between gap-3"><span className="text-xs text-slate-400">{postDraft.length}/2000</span><button type="submit" disabled={posting || !postDraft.trim()} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{posting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {posting ? 'Publishing...' : 'Publish post'}</button></div>
                <p className="text-xs text-slate-400">Keep posts respectful. Do not share private medical records or sensitive personal information.</p>
              </form>
              {feedError && <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{feedError}</div>}
              <button type="button" onClick={() => setActiveView('home')} className="text-sm font-semibold text-teal-700">Back to Home Feed</button>
            </section>
          )}

          {activeView === 'overview' && (
            <>
              <div className="bg-gradient-to-r from-blue-700 to-blue-500 rounded-3xl p-7 md:p-10 text-white shadow-lg">
                <div className="flex items-center gap-2 text-blue-100 text-sm font-medium mb-4"><ShieldCheck size={17} /> Your account is signed in</div>
                <h1 className="text-3xl md:text-4xl font-bold">Welcome to HEELING, {displayName}.</h1>
                <p className="text-blue-100 mt-3 max-w-2xl leading-relaxed">Your connected healthcare experience starts here. Manage your personal identity and explore the HEELING ecosystem.</p>
                <div className="mt-6 inline-flex items-center gap-2 bg-white/15 rounded-xl px-4 py-3 text-sm"><UserCircle2 size={18} />{session.user.email}</div>
              </div>

              <section className="mt-10">
                <h2 className="text-xl font-bold mb-5">Your HEELING workspace</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[
                    { icon: UserCircle2, title: 'Personal profile', text: 'Manage your personal identity and account information.', action: () => setActiveView('profile') },
                    { icon: HeartPulse, title: 'Health wallet', text: 'A future home for your health-related information.' },
                    { icon: Stethoscope, title: 'Find healthcare', text: 'Discover healthcare professionals and services.' },
                    { icon: Building2, title: 'Organisations', text: 'Explore hospitals, clinics and healthcare organisations.' },
                    { icon: MessageCircle, title: 'Messages', text: 'Your future space for connected conversations.' },
                    { icon: ShieldCheck, title: 'Trust & verification', text: 'Learn how identity and professional verification will work.' }
                  ].map((item) => {
                    const Icon = item.icon
                    return (
                      <button key={item.title} onClick={item.action || (() => setProfileMessage('This section is planned and will be activated in a future development phase.'))} className="text-left bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md transition">
                        <div className="bg-teal-50 text-teal-700 w-11 h-11 rounded-xl flex items-center justify-center mb-4"><Icon size={22} /></div>
                        <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                        <p className="text-slate-500 text-sm leading-relaxed">{item.text}</p>
                      </button>
                    )
                  })}
                </div>
                {profileMessage && <p className="mt-4 text-sm text-teal-700">{profileMessage}</p>}
              </section>
            </>
          )}

          {activeView === 'directory' && (() => {
            const filtered = publicIdentities.filter(item => {
              const term = directorySearch.trim().toLowerCase()
              const matchesSearch = !term || [item.display_name, item.description, item.country, item.location, item.identity_type].some(value => value?.toLowerCase().includes(term))
              return matchesSearch && (directoryType === 'all' || item.identity_type === directoryType)
            })
            return (
              <section className="max-w-5xl space-y-6">
                <div className="flex items-start gap-3">
                  <div className="bg-teal-100 text-teal-700 rounded-2xl p-3"><Globe2 size={25} /></div>
                  <div><h1 className="text-2xl font-bold">Public identity directory</h1><p className="text-sm text-slate-500 mt-1">Discover people, professionals, businesses and healthcare organisations that have chosen to publish their profiles.</p></div>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-[1fr_220px] gap-3">
                  <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3"><Search size={18} className="text-slate-400" /><input value={directorySearch} onChange={event => setDirectorySearch(event.target.value)} className="w-full py-3 outline-none" placeholder="Search names, descriptions or locations" /></div>
                  <select value={directoryType} onChange={event => setDirectoryType(event.target.value)} className="border border-slate-200 rounded-xl px-3 py-3 bg-white"><option value="all">All identity types</option><option value="professional">Professionals</option><option value="organisation">Organisations</option><option value="business">Businesses</option><option value="seller">Sellers</option><option value="personal">Personal profiles</option></select>
                </div>
                {directoryError && <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{directoryError}</div>}
                {relationshipError && <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-sm text-amber-800">{relationshipError}</div>}
                {directoryLoading ? <div className="flex items-center gap-2 text-slate-500"><Loader2 size={18} className="animate-spin" /> Loading public identities...</div> : filtered.length ? <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{filtered.map(item => <article key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5"><div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-wide text-teal-700 bg-teal-50 rounded-full px-3 py-1">{item.identity_type}</span><span className="text-xs text-green-700 bg-green-50 rounded-full px-3 py-1">Published</span></div><h2 className="text-xl font-bold mt-4">{item.display_name}</h2>
                {item.identity_type !== 'personal' && <button type="button" onClick={() => toggleIdentityFollow(item.id)} disabled={relationshipBusyId === item.id} className={`mt-3 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50 ${identityFollowIds.includes(item.id) ? 'border border-slate-200 text-slate-700' : 'bg-blue-600 text-white'}`}>{relationshipBusyId === item.id ? 'Please wait...' : identityFollowIds.includes(item.id) ? 'Following · Unfollow' : 'Follow'}</button>}<p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.description || 'No description provided.'}</p>{(item.location || item.country) && <p className="text-xs text-slate-500 mt-4">{[item.location, item.country].filter(Boolean).join(', ')}</p>}{item.website && <a href={item.website} target="_blank" rel="noreferrer" className="inline-flex mt-4 text-sm font-semibold text-teal-700 hover:underline">Visit website <ArrowRight size={15} className="ml-1" /></a>}</article>)}</div> : <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center"><Globe2 size={30} className="mx-auto text-slate-300" /><h2 className="font-bold mt-3">{publicIdentities.length ? 'No matching identities' : 'No published identities yet'}</h2><p className="text-sm text-slate-500 mt-2">{publicIdentities.length ? 'Try another search or identity type.' : 'Published profiles will appear here when their owners make them public.'}</p></div>}
                <p className="text-xs text-slate-400">Only profiles marked public appear here. Private contact details and private images are not displayed. Publication does not mean an identity or credential has been verified.</p>
              </section>
            )
          })()}

          {activeView === 'identities' && (
            <section className="max-w-4xl space-y-6">
              <div>
                <h1 className="text-2xl font-bold">My identities</h1>
                <p className="text-slate-500 mt-2 text-sm">One HEELING account can manage separate personal, professional and organisation identities.</p>
              </div>

              {identityError && <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{identityError}</div>}
              {identityMessage && <div className="rounded-xl border border-green-100 bg-green-50 p-4 text-sm text-green-700">{identityMessage}</div>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {identities.map(identity => (
                  <div key={identity.id} className="bg-white border border-slate-200 rounded-2xl p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="bg-teal-50 text-teal-700 w-11 h-11 rounded-xl flex items-center justify-center"><BriefcaseBusiness size={21} /></div>
                      <span className={`text-xs font-semibold rounded-full px-3 py-1 ${identity.is_public ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'}`}>{identity.is_public ? 'Public' : 'Private'}</span>
                    </div>
                    {editingIdentityId === identity.id ? (
                      <div className="mt-4 space-y-3">
                        <label className="block text-xs font-semibold text-slate-500">Edit display name</label>
                        <input
                          value={editingIdentityName}
                          onChange={event => setEditingIdentityName(event.target.value)}
                          maxLength={100}
                          className="w-full border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-blue-500"
                        />
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => saveIdentityName(identity)} disabled={identitySaving} className="flex items-center gap-2 bg-blue-600 text-white rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-60">
                            {identitySaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                            Save
                          </button>
                          <button type="button" onClick={() => { setEditingIdentityId(null); setEditingIdentityName('') }} className="flex items-center gap-2 border border-slate-200 text-slate-600 rounded-lg px-3 py-2 text-sm font-semibold">
                            <X size={15} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h2 className="font-bold text-lg mt-4">{identity.display_name}</h2>
                        <p className="text-sm text-slate-500 mt-1 capitalize">{identity.identity_type} identity</p>
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                          <button type="button" onClick={async () => { setSelectedIdentityId(identity.id); setIdentityDetails({ description: identity.description || '', contact_email: identity.contact_email || '', contact_phone: identity.contact_phone || '', website: identity.website || '', country: identity.country || 'Nigeria', location: identity.location || '' }); setIdentityImageUrl(''); if (identity.image_path) { const signed = await supabase.storage.from('identity-assets').createSignedUrl(identity.image_path, 3600); setIdentityImageUrl(signed.data?.signedUrl || '') }; setActiveView('identity-detail') }} className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-blue-800">
                            View identity <ArrowRight size={15} />
                          </button>
                          <button type="button" onClick={() => beginEditIdentity(identity)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-800">
                            <Pencil size={15} /> Edit details
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <h2 className="font-bold text-lg">Create a managed identity</h2>
                <p className="text-sm text-slate-500 mt-1 mb-5">Create a separate identity without creating another login. New identities start as drafts.</p>
                <form onSubmit={createIdentity} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Identity type</label>
                    <select value={identityType} onChange={e => setIdentityType(e.target.value as ManagedIdentity['identity_type'])} className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white">
                      <option value="professional">Professional profile</option>
                      <option value="business">Business page</option>
                      <option value="organisation">Organisation workspace</option>
                      <option value="seller">Seller store</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Display name</label>
                    <input value={identityName} onChange={e => setIdentityName(e.target.value)} required maxLength={100} className="w-full border border-slate-200 rounded-xl px-4 py-3" placeholder="Enter the name for this identity" />
                  </div>
                  <button type="submit" disabled={identityLoading} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl px-6 py-3 font-semibold">
                    {identityLoading ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                    {identityLoading ? 'Creating...' : 'Create identity'}
                  </button>
                </form>
              </div>
              <p className="text-xs text-slate-400">Creating an identity does not verify professional credentials, establish an organisation, or grant access to protected health records. Those checks and permissions will be built separately.</p>
            </section>
          )}

          {activeView === 'identity-detail' && (() => {
            const selectedIdentity = identities.find(identity => identity.id === selectedIdentityId)
            if (!selectedIdentity) {
              return (
                <section className="max-w-3xl bg-white border border-slate-200 rounded-3xl p-7">
                  <h1 className="text-2xl font-bold">Identity not found</h1>
                  <p className="text-sm text-slate-500 mt-2">This identity may no longer be available in your account.</p>
                  <button type="button" onClick={() => setActiveView('identities')} className="mt-5 inline-flex items-center gap-2 text-teal-700 font-semibold"><ArrowLeft size={17} /> Back to My identities</button>
                </section>
              )
            }
            return (
              <section className="max-w-3xl space-y-5">
                <button type="button" onClick={() => setActiveView('identities')} className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:text-blue-800">
                  <ArrowLeft size={17} /> Back to My identities
                </button>
                <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-700 to-blue-500 p-7 md:p-9 text-white">
                    <div className="bg-white/15 w-14 h-14 rounded-2xl flex items-center justify-center mb-5"><BriefcaseBusiness size={29} /></div>
                    <p className="text-blue-100 text-sm font-medium capitalize">{selectedIdentity.identity_type} identity</p>
                    <h1 className="text-3xl font-bold mt-2 break-words">{selectedIdentity.display_name}</h1>
                    <span className="inline-flex mt-4 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold capitalize">{selectedIdentity.status.replace('_', ' ')}</span>
                  </div>
                  <div className="p-6 md:p-8 space-y-5">
                    <div>
                      <h2 className="font-bold text-lg">Identity overview</h2>
                      <p className="text-sm text-slate-500 mt-1">This is a separate identity managed by your HEELING account.</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Identity type</p>
                        <p className="mt-2 font-semibold capitalize">{selectedIdentity.identity_type}</p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wide">Current status</p>
                        <p className="mt-2 font-semibold capitalize">{selectedIdentity.status.replace('_', ' ')}</p>
                      </div>
                    </div>
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                      <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm"><ShieldCheck size={17} /> Verification not completed</div>
                      <p className="text-sm text-amber-800/90 mt-2">This identity is not verified or publicly published. Professional credentials and organisation details will require separate checks before verification can be granted.</p>
                    </div>
                    <div className="rounded-2xl border border-teal-100 bg-teal-50 p-5 space-y-3">
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <div>
                          <h2 className="font-bold text-lg">Publishing & visibility</h2>
                          <p className="text-sm text-slate-600 mt-1">Current visibility: <strong>{selectedIdentity.is_public ? 'Public' : 'Private'}</strong></p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${selectedIdentity.is_public ? 'bg-green-100 text-green-800' : 'bg-white text-slate-600'}`}>{selectedIdentity.is_public ? 'Published' : 'Draft / private'}</span>
                      </div>
                      <p className="text-sm text-slate-600">When public, the identity name, type, description, website and location can be shown in HEELING's public identity directory. Contact details and private images are not included.</p>
                      <button type="button" disabled={identitySaving || (!selectedIdentity.is_public && !selectedIdentity.description?.trim())} onClick={() => setIdentityVisibility(selectedIdentity, !selectedIdentity.is_public)} className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-sm text-white disabled:opacity-50 ${selectedIdentity.is_public ? 'bg-slate-700 hover:bg-slate-800' : 'bg-blue-600 hover:bg-blue-700'}`}>
                        {identitySaving ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                        {selectedIdentity.is_public ? 'Make identity private' : 'Publish identity'}
                      </button>
                      {!selectedIdentity.is_public && !selectedIdentity.description?.trim() && <p className="text-xs text-slate-500">Add a description below before publishing.</p>}
                      <p className="text-xs text-slate-500">Publishing does not verify credentials or approve a healthcare organisation. Professional verification remains separate.</p>
                    </div>
                    <form onSubmit={event => saveIdentityDetails(event, selectedIdentity)} className="space-y-4 border-t border-slate-100 pt-6">
                      <h2 className="font-bold text-lg">Identity profile details</h2>
                      <div><label className="block text-sm font-semibold mb-2">Description / biography</label><textarea value={identityDetails.description} onChange={event => setIdentityDetails({ ...identityDetails, description: event.target.value })} maxLength={600} rows={4} className="w-full border border-slate-200 rounded-xl px-4 py-3" placeholder="Introduce this person, business or organisation." /></div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div><label className="block text-sm font-semibold mb-2">Contact email</label><input type="email" value={identityDetails.contact_email} onChange={event => setIdentityDetails({ ...identityDetails, contact_email: event.target.value })} maxLength={254} className="w-full border border-slate-200 rounded-xl px-4 py-3" /></div>
                        <div><label className="block text-sm font-semibold mb-2">Contact phone</label><input type="tel" value={identityDetails.contact_phone} onChange={event => setIdentityDetails({ ...identityDetails, contact_phone: event.target.value })} maxLength={30} className="w-full border border-slate-200 rounded-xl px-4 py-3" /></div>
                        <div><label className="block text-sm font-semibold mb-2">Website</label><input type="url" value={identityDetails.website} onChange={event => setIdentityDetails({ ...identityDetails, website: event.target.value })} maxLength={255} placeholder="https://" className="w-full border border-slate-200 rounded-xl px-4 py-3" /></div>
                        <div><label className="block text-sm font-semibold mb-2">Country</label><input value={identityDetails.country} onChange={event => setIdentityDetails({ ...identityDetails, country: event.target.value })} maxLength={80} className="w-full border border-slate-200 rounded-xl px-4 py-3" /></div>
                        <div className="sm:col-span-2"><label className="block text-sm font-semibold mb-2">City or location</label><input value={identityDetails.location} onChange={event => setIdentityDetails({ ...identityDetails, location: event.target.value })} maxLength={120} className="w-full border border-slate-200 rounded-xl px-4 py-3" /></div>
                      </div>
                      <button type="submit" disabled={identitySaving} className="inline-flex items-center gap-2 bg-blue-600 text-white rounded-xl px-5 py-3 font-semibold text-sm disabled:opacity-60">{identitySaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save profile details</button>
                    </form>
                    <div className="border-t border-slate-100 pt-6 space-y-3">
                      <h2 className="font-bold text-lg">Profile image or organisation logo</h2>
                      {identityImageUrl && <img src={identityImageUrl} alt="Identity profile" className="w-24 h-24 rounded-2xl object-cover border border-slate-200" />}
                      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={identityImageUploading} onChange={event => { const file = event.target.files?.[0]; if (file) uploadIdentityImage(file, selectedIdentity); event.currentTarget.value = '' }} className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-4 file:py-2 file:font-semibold file:text-teal-700" />
                      <p className="text-xs text-slate-400">JPG, PNG or WebP. Maximum 5 MB. Stored privately and visible only to the signed-in account in this development phase.</p>
                      {identityImageUploading && <p className="text-sm text-teal-700">Uploading image...</p>}
                    </div>
                    <button type="button" onClick={() => { setActiveView('identities'); beginEditIdentity(selectedIdentity) }} className="inline-flex items-center gap-2 border border-slate-200 text-slate-700 rounded-xl px-5 py-3 font-semibold text-sm"><Pencil size={16} /> Edit identity name</button>
                  </div>
                </div>
              </section>
            )
          })()}

          {activeView === 'member-profile' && (
            <section className="max-w-3xl mx-auto">
              <button type="button" onClick={() => setActiveView('home')} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-teal-700"><ArrowLeft size={17} /> Back to Home Feed</button>
              {memberProfileLoading ? (
                <div className="flex items-center gap-2 text-slate-500"><Loader2 size={18} className="animate-spin" /> Loading member profile...</div>
              ) : memberProfileError ? (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">{memberProfileError}</div>
              ) : selectedMemberProfile && (
                <article className="rounded-3xl border border-slate-200 bg-white p-7">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 text-teal-700"><UserCircle2 size={38} /></div>
                    <div>
                      <h1 className="text-2xl font-bold">{selectedMemberProfile.full_name || 'HEELING member'}</h1>
                      {selectedMemberProfile.username && <p className="mt-1 text-sm text-slate-500">@{selectedMemberProfile.username}</p>}
                    </div>
                  </div>
                  <div className="mt-5">
                    {!memberConnection && <button type="button" onClick={connectWithMember} disabled={connectionBusy} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{connectionBusy ? 'Please wait...' : 'Connect'}</button>}
                    {memberConnection?.status === 'pending' && memberConnection.requester_id === session?.user.id && <span className="rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700">Connection request sent</span>}
                    {memberConnection?.status === 'pending' && memberConnection.recipient_id === session?.user.id && <button type="button" onClick={connectWithMember} disabled={connectionBusy} className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{connectionBusy ? 'Please wait...' : 'Accept connection'}</button>}
                    {memberConnection?.status === 'accepted' && <span className="rounded-xl bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-700">Connected</span>}
                  </div>
                  <div className="mt-7 border-t border-slate-100 pt-5">
                    <h2 className="font-bold">About</h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{selectedMemberProfile.bio || 'This member has not added a bio yet.'}</p>
                  </div>
                  <p className="mt-6 text-xs text-slate-400">Public member profile. Private contact details are not displayed.</p>
                </article>
              )}
            </section>
          )}

          {activeView === 'profile' && profile && (
            <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-9 max-w-3xl">
              <div className="mb-7">
                <div className="bg-teal-50 text-teal-700 w-14 h-14 rounded-2xl flex items-center justify-center mb-4"><UserCircle2 size={30} /></div>
                <h1 className="text-2xl font-bold">Personal profile</h1>
                <p className="text-slate-500 mt-2 text-sm">Manage the personal information connected to your HEELING account.</p>
              </div>

              <form onSubmit={saveProfile} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold mb-2">Full name *</label>
                  <input value={profile.full_name} onChange={e => setProfile({ ...profile, full_name: e.target.value })} required maxLength={100} className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500" placeholder="Your full name" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Username</label>
                  <div className="flex items-center border border-slate-200 rounded-xl px-4 focus-within:border-blue-500">
                    <span className="text-slate-400">@</span>
                    <input value={profile.username || ''} onChange={e => setProfile({ ...profile, username: e.target.value.replace(/^@/, '') })} minLength={3} maxLength={24} pattern="[A-Za-z0-9_]{3,24}" className="w-full px-2 py-3 outline-none" placeholder="yourusername" />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">3–24 letters, numbers or underscores. Usernames must be unique.</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Email address</label>
                  <input value={session.user.email || ''} readOnly className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-slate-50 text-slate-500" />
                  <p className="text-xs text-slate-400 mt-1">Your sign-in email is managed by your authentication provider.</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Phone number</label>
                  <input type="tel" value={profile.phone_number || ''} onChange={e => setProfile({ ...profile, phone_number: e.target.value })} maxLength={30} className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500" placeholder="Add a phone number (optional)" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Country</label>
                  <input value={profile.country} onChange={e => setProfile({ ...profile, country: e.target.value })} maxLength={80} className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500" placeholder="Country" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">City or location</label>
                  <input value={profile.location || ''} onChange={e => setProfile({ ...profile, location: e.target.value })} maxLength={120} className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500" placeholder="City or state (optional)" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">About you</label>
                  <textarea value={profile.bio || ''} onChange={e => setProfile({ ...profile, bio: e.target.value })} maxLength={300} rows={4} className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-blue-500 resize-y" placeholder="Write a short introduction (optional)" />
                  <p className="text-xs text-slate-400 mt-1">{(profile.bio || '').length}/300 characters</p>
                </div>

                {profileMessage && <div className="rounded-xl bg-green-50 text-green-700 p-3 text-sm">{profileMessage}</div>}
                <button type="submit" disabled={saving || profileLoading} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl px-6 py-3.5 font-semibold">
                  {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  {saving ? 'Saving profile...' : 'Save changes'}
                </button>
              </form>
            </section>
          )}

          <p className="text-center text-slate-400 text-xs mt-12">HEELING is under development. Do not enter sensitive medical information in this profile.</p>
        </div>
      </div>
    )
  }

  if (authMode !== null) return <Auth key={authMode} initialMode={authMode} />

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2"><div className="bg-blue-600 text-white p-2 rounded-xl"><Activity size={24} /></div><span className="text-2xl font-bold tracking-tight text-teal-700">HEELING</span></div>
        <div className="flex gap-3">
          <button onClick={() => setAuthMode('signin')} className="text-sm font-semibold text-slate-700">Sign in</button>
          <button onClick={() => setAuthMode('signup')} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold">Get started</button>
        </div>
      </header>
      <main>
        <section className="px-6 py-24 text-center bg-gradient-to-b from-blue-50 to-white">
          <div className="inline-flex items-center gap-2 bg-teal-100 text-teal-700 px-4 py-2 rounded-full text-sm font-medium mb-8"><ShieldCheck size={16} />Healthcare, Connected.</div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight max-w-4xl mx-auto">Healthcare is better<span className="block text-teal-700">when we're connected.</span></h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto mt-6 leading-relaxed">Discover healthcare services, connect with professionals, access trusted information and become part of a connected healthcare community.</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-10">
            <button onClick={() => setAuthMode('signup')} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2">Create your account<ArrowRight size={18} /></button>
            <button onClick={() => document.getElementById('ecosystem')?.scrollIntoView({ behavior: 'smooth' })} className="border border-slate-300 hover:bg-slate-50 px-8 py-4 rounded-xl font-semibold">Explore HEELING</button>
          </div>
          <p className="text-sm text-slate-400 mt-6">Starting in Nigeria. Built for the world.</p>
        </section>
        <section id="ecosystem" className="px-6 py-20 max-w-6xl mx-auto">
          <div className="text-center mb-12"><p className="text-teal-700 font-semibold text-sm uppercase tracking-widest">One connected ecosystem</p><h2 className="text-3xl md:text-4xl font-bold mt-3">Everything healthcare, connected.</h2><p className="text-slate-500 mt-4 max-w-2xl mx-auto">Bringing people, professionals and healthcare organisations together in one digital environment.</p></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Users, title: 'Personal Healthcare', text: 'A connected space for individuals and patients.' },
              { icon: Stethoscope, title: 'Professional Network', text: 'Connect with verified healthcare professionals.' },
              { icon: Building2, title: 'Healthcare Organisations', text: 'Bring hospitals, clinics and healthcare businesses together.' },
              { icon: HeartPulse, title: 'Healthcare Marketplace', text: 'Discover healthcare products and services.' },
              { icon: MessageCircle, title: 'Communication', text: 'Connect and communicate within the ecosystem.' },
              { icon: ShieldCheck, title: 'Trust & Verification', text: 'Support a more trustworthy healthcare environment.' }
            ].map(item => {
              const Icon = item.icon
              return <div key={item.title} className="border border-slate-200 rounded-2xl p-7 hover:shadow-lg transition-shadow"><div className="bg-teal-50 text-teal-700 w-12 h-12 rounded-xl flex items-center justify-center mb-5"><Icon size={24} /></div><h3 className="font-bold text-lg mb-2">{item.title}</h3><p className="text-slate-500 leading-relaxed">{item.text}</p></div>
            })}
          </div>
        </section>
        <footer className="bg-slate-950 text-white px-6 py-12 text-center"><h2 className="text-2xl font-bold text-teal-300">HEELING</h2><p className="text-slate-400 mt-2">Healthcare, Connected.</p><p className="text-slate-500 text-sm mt-8">© 2026 HEELING. All rights reserved.</p></footer>
      </main>
    </div>
  )
}

export default App
