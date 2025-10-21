'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type League = {
  id: string
  name: string
  seasonYear: number
  commissioner: {
    username: string
  }
  _count: {
    members: number
  }
}

type Invite = {
  id: string
  leagueId: string
  email: string
  expiresAt: string
  league: League
}

export default function JoinLeaguePage({
  params,
}: {
  params: { inviteCode: string }
}) {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [invite, setInvite] = useState<Invite | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [joining, setJoining] = useState(false)

  useEffect(() => {
    async function fetchInvite() {
      try {
        const response = await fetch(`/api/invites/${params.inviteCode}`)
        const data = await response.json()

        if (!response.ok) {
          setError(data.error || 'Invalid or expired invite')
          return
        }

        setInvite(data.invite)
      } catch (err) {
        setError('Failed to load invite')
      } finally {
        setLoading(false)
      }
    }

    fetchInvite()
  }, [params.inviteCode])

  async function handleJoin() {
    if (!session) {
      router.push(`/login?callbackUrl=/join/${params.inviteCode}`)
      return
    }

    setJoining(true)
    setError('')

    try {
      const response = await fetch(`/api/invites/${params.inviteCode}`, {
        method: 'POST',
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Failed to join league')
        return
      }

      router.push(`/leagues/${data.league.id}`)
      router.refresh()
    } catch (err) {
      setError('Something went wrong. Please try again.')
    } finally {
      setJoining(false)
    }
  }

  if (loading || status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">
              Loading invite...
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !invite) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Invalid Invite</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button className="w-full">Go to Dashboard</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>You&apos;re Invited!</CardTitle>
          <CardDescription>
            Join {invite.league.name} and start making your picks
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium">League:</span>
              <span className="text-sm text-muted-foreground">
                {invite.league.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Season:</span>
              <span className="text-sm text-muted-foreground">
                {invite.league.seasonYear}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Commissioner:</span>
              <span className="text-sm text-muted-foreground">
                {invite.league.commissioner.username}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Members:</span>
              <span className="text-sm text-muted-foreground">
                {invite.league._count.members}
              </span>
            </div>
          </div>

          {error && (
            <div className="text-sm text-destructive">{error}</div>
          )}

          <div className="flex gap-2">
            {session ? (
              <>
                <Link href="/dashboard" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
                <Button
                  onClick={handleJoin}
                  disabled={joining}
                  className="flex-1"
                >
                  {joining ? 'Joining...' : 'Join League'}
                </Button>
              </>
            ) : (
              <>
                <Link href="/register" className="flex-1">
                  <Button variant="outline" className="w-full">
                    Sign Up
                  </Button>
                </Link>
                <Link href={`/login?callbackUrl=/join/${params.inviteCode}`} className="flex-1">
                  <Button className="w-full">
                    Login to Join
                  </Button>
                </Link>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
