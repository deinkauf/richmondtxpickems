'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const createLeagueSchema = z.object({
  name: z.string().min(3, 'League name must be at least 3 characters'),
  seasonYear: z.string(),
  picksVisibleBeforeGames: z.enum(['true', 'false']),
  allowLateJoins: z.enum(['true', 'false']),
})

type CreateLeagueFormValues = z.infer<typeof createLeagueSchema>

export default function CreateLeaguePage() {
  const router = useRouter()
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const currentYear = new Date().getFullYear()
  const years = [currentYear, currentYear + 1]

  const form = useForm<CreateLeagueFormValues>({
    resolver: zodResolver(createLeagueSchema),
    defaultValues: {
      name: '',
      seasonYear: currentYear.toString(),
      picksVisibleBeforeGames: 'false',
      allowLateJoins: 'true',
    },
  })

  async function onSubmit(data: CreateLeagueFormValues) {
    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/leagues', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          seasonYear: parseInt(data.seasonYear),
          settings: {
            picksVisibleBeforeGames: data.picksVisibleBeforeGames === 'true',
            allowLateJoins: data.allowLateJoins === 'true',
            scoringSystem: 'confidence',
          },
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error || 'Failed to create league')
        return
      }

      router.push(`/leagues/${result.league.id}`)
      router.refresh()
    } catch (error) {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Create a New League</CardTitle>
          <CardDescription>
            Set up your college football pickems league. You&apos;ll be able to
            invite members and select games after creation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>League Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Richmond TX College Football"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Choose a memorable name for your league
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="seasonYear"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Season Year</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a season year" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="picksVisibleBeforeGames"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pick Visibility</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="false">
                          Hidden until games start
                        </SelectItem>
                        <SelectItem value="true">
                          Visible to all members
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Control whether members can see each other&apos;s picks
                      before games start
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="allowLateJoins"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Late Joins</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">
                          Allow members to join after season starts
                        </SelectItem>
                        <SelectItem value="false">
                          Lock league when season starts
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Decide if new members can join after the season begins
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {error && (
                <div className="text-sm text-destructive">{error}</div>
              )}

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading ? 'Creating...' : 'Create League'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
