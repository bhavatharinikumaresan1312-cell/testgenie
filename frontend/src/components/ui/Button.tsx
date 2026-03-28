import { forwardRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 select-none disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7353F6]/40',
  {
    variants: {
      variant: {
        primary:   'btn-gradient text-white active:scale-[0.98]',
        secondary: 'btn-secondary text-[#231F20] active:scale-[0.98]',
        ghost:     'hover:bg-[#EBEBEB] text-[#231F20]/70 hover:text-[#231F20]',
        danger:    'text-red-600 hover:bg-red-50',
        success:   'text-emerald-600 hover:bg-emerald-50',
        outline:   'bg-white border-[1.5px] border-[#EBEBEB] text-[#231F20] hover:border-[#7353F6] hover:text-[#7353F6]',
      },
      size: {
        sm:   'min-h-[40px] px-4 text-sm rounded-xl',
        md:   'min-h-[44px] px-5 text-sm rounded-xl',
        lg:   'min-h-[48px] px-6 text-base rounded-2xl',
        xl:   'min-h-[54px] px-8 text-base rounded-2xl',
        icon: 'h-11 w-11 rounded-xl',
      },
    },
    defaultVariants: { variant: 'outline', size: 'md' },
  }
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
)
Button.displayName = 'Button'

export { Button, buttonVariants }
